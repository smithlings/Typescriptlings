// Wrong: both deliveries wait for one enrolment, and then each of them sends a receipt
// Caught by: two deliveries at the same moment enrol once and mail once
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

function eventOf(text: string): { id: string; payment?: Payment } | undefined {
	let v: unknown;
	try { v = JSON.parse(text); } catch { return undefined; }
	if (typeof v !== "object" || v === null) return undefined;
	const { id, type, data } = v as Record<string, unknown>;
	if (typeof id !== "string" || typeof type !== "string") return undefined;
	if (type !== "payment.succeeded") return { id };
	if (typeof data !== "object" || data === null) return undefined;
	const { student, course, amount } = data as Record<string, unknown>;
	if (typeof student !== "string" || typeof course !== "string" || typeof amount !== "number") return undefined;
	return { id, payment: { student, course, amountCents: Math.round(amount * 100) } };
}
export function paymentsApp({ secret, now, enrol, sendReceipt, log }: Deps): Hono {
	const app = new Hono();
	const finished = new Set<string>();
	const running = new Map<string, Promise<void>>();
	app.post("/webhooks/payments", async (c) => {
		const body = await c.req.text();
		const time = c.req.header("x-pay-time") ?? "";
		if (!isSignatureOf(`${time}.${body}`, c.req.header("x-pay-signature") ?? "", secret)) return c.text("signature", 401);
		if (!(Math.abs(now() / 1000 - Number(time)) <= 300)) return c.text("time", 401);
		const event = eventOf(body);
		if (event === undefined) return c.text("no event", 400);
		const { id, payment } = event;
		if (payment === undefined) return c.text("not needed");
		if (finished.has(id)) return c.text("known");
		let work = running.get(id);
		if (work === undefined) running.set(id, (work = enrol(payment)));
		try { await work; finished.add(id); } catch (err) { log(err); return c.text("later", 503); } finally { running.delete(id); }
		void sendReceipt(payment).catch(log);
		return c.text("ok");
	});
	return app;
}
