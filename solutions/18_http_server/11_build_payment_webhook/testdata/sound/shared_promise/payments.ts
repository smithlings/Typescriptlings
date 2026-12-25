// Sound: answers a failure in the route itself with a 503, and not in app.onError. The route shows every answer that the provider can get, and other routes would need their own
import { Hono } from "hono";
import { isSignatureOf } from "./signature.ts";
export interface Payment {
	student: string;
	course: string;
	amountCents: number;
}
export interface Deps {
	secret: string;
	now: () => number;
	enrol: (payment: Payment) => Promise<void>;
	sendReceipt: (payment: Payment) => Promise<void>;
	log: (err: unknown) => void;
}
type Raw = Record<string, unknown>;
const isObject = (v: unknown): v is Raw => typeof v === "object" && v !== null && !Array.isArray(v);
function parse(text: string): unknown {
	try {
		return JSON.parse(text);
	} catch {
		return undefined;
	}
}
export function paymentsApp({ secret, now, enrol, sendReceipt, log }: Deps): Hono {
	const taken = new Map<string, Promise<void>>();
	const app = new Hono();
	app.post("/webhooks/payments", async (c) => {
		const time = c.req.header("x-pay-time") ?? "";
		const body = await c.req.text();
		if (time === "" || !(Math.abs(now() / 1000 - Number(time)) <= 300)) return c.text("time", 401);
		if (!isSignatureOf(`${time}.${body}`, c.req.header("x-pay-signature") ?? "", secret)) return c.text("signature", 401);
		const event = parse(body);
		if (!isObject(event) || typeof event.id !== "string" || typeof event.type !== "string") return c.text("no event", 400);
		if (event.type !== "payment.succeeded") return c.text("not needed");
		const { data } = event;
		if (!isObject(data) || typeof data.student !== "string" || typeof data.course !== "string" || typeof data.amount !== "number")
			return c.text("no payment", 400);
		const payment: Payment = {
			student: data.student as string,
			course: data.course as string,
			amountCents: Math.round((data.amount as number) * 100),
		};
		const id = event.id;
		let work = taken.get(id);
		if (work === undefined) {
			work = enrol(payment);
			taken.set(id, work);
			work.then(
				() => sendReceipt(payment).catch(log),
				() => taken.delete(id),
			);
		}
		try {
			await work;
		} catch (error) {
			log(error);
			return c.text("try again", 503);
		}
		return c.text("thanks");
	});
	return app;
}
