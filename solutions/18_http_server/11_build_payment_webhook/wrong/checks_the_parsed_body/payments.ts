// Wrong: JSON.stringify(JSON.parse(...)) is another text: 120.0 becomes 120, spaces are gone
// Caught by: an event is accepted as the provider wrote it
import { Hono } from "hono";
import { isSignatureOf } from "./signature.ts";

export interface Payment {
	student: string;
	course: string;
	amountCents: number;
}

export interface Deps {
	/** The key for the signatures. */
	secret: string;
	/** The time in milliseconds, as Date.now gives it. */
	now: () => number;
	/** Gives the student the place in the course. Quick, and safe to call again when it rejected. */
	enrol: (payment: Payment) => Promise<void>;
	/** Sends a mail to the student. */
	sendReceipt: (payment: Payment) => Promise<void>;
	log: (err: unknown) => void;
}

const FIVE_MINUTES = 5 * 60 * 1000;

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

function parseJson(text: string): unknown {
	try {
		return JSON.parse(text);
	} catch {
		return undefined;
	}
}

function parsePayment(data: unknown): Payment | undefined {
	if (!isObject(data)) return undefined;
	const { student, course, amount } = data;
	if (typeof student !== "string" || typeof course !== "string" || typeof amount !== "number") return undefined;
	return { student, course, amountCents: Math.round(amount * 100) };
}

export function paymentsApp({ secret, now, enrol, sendReceipt, log }: Deps): Hono {
	const app = new Hono();
	/** By event id. A delivery that comes while the first is under way waits for the same promise. */
	const enrolments = new Map<string, Promise<void>>();

	app.post("/webhooks/payments", async (c) => {
		const time = c.req.header("x-pay-time") ?? "";
		const signature = c.req.header("x-pay-signature") ?? "";
		const body = JSON.stringify(await c.req.json());
		if (!isSignatureOf(`${time}.${body}`, signature, secret)) return c.json({ error: "wrong signature" }, 401);
		if (!(Math.abs(now() - Number(time) * 1000) <= FIVE_MINUTES)) return c.json({ error: "wrong time" }, 401);

		const event = parseJson(body);
		if (!isObject(event) || typeof event.id !== "string" || typeof event.type !== "string") return c.json({ error: "no event" }, 400);
		if (event.type !== "payment.succeeded") return c.body(null, 204);
		const payment = parsePayment(event.data);
		if (payment === undefined) return c.json({ error: "no payment data" }, 400);

		let enrolment = enrolments.get(event.id);
		if (enrolment === undefined) {
			const { id } = event;
			enrolment = enrol(payment);
			enrolments.set(id, enrolment);
			enrolment.then(
				() => sendReceipt(payment).catch(log),
				() => enrolments.delete(id),
			);
		}
		await enrolment;
		return c.body(null, 204);
	});

	app.onError((err, c) => {
		log(err);
		return c.json({ error: "please send it again" }, 500);
	});
	return app;
}
