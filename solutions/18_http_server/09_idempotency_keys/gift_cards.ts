// A client that gets no answer cannot know whether its order went through, so
// it sends it again. To make that safe, it puts a random Idempotency-Key on the
// request and sends the same key each time. The server does the work once per
// key and gives every repeat the first answer.
//
// This API sells gift cards and remembers its answers. In production, some
// customers paid twice, one was told that an order for 50 euros was done when it
// was the one for 20, and one got the card of somebody else. The Map stands in
// for a database table.
//
// Done when: `giftCardApp` charges once for each order, however often it comes:
//  - Stage 1: a repeat gets the same status and body as the first request. Two
//    customers can use the same key without noticing each other. A key used
//    again for another amount or email gets a 422 and no charge.
//  - Stage 2: a repeat that comes during the first charge gets that answer too,
//    or a 409 and that answer when it tries again later. Another order that
//    comes with the key then gets a 422 or a 409.
//  - Stage 2: a charge that failed leaves the key free. The order can be sent
//    again, and is paid once. `Charge` rejects only when no money was taken.
import { Hono } from "hono";
import { validator } from "hono/validator";

export interface Order {
	cents: number;
	email: string;
}

/** Takes the money and resolves with the id of the charge. */
export type Charge = (customer: string, order: Order) => Promise<string>;

function parseOrder(value: unknown): Order | undefined {
	if (typeof value !== "object" || value === null) return undefined;
	if (!("cents" in value) || typeof value.cents !== "number" || !Number.isInteger(value.cents) || value.cents <= 0) return undefined;
	if (!("email" in value) || typeof value.email !== "string" || !value.email.includes("@")) return undefined;
	return { cents: value.cents, email: value.email };
}

const checkOrder = validator("json", (value, c) => parseOrder(value) ?? c.json({ error: "cents and email are required" }, 400));

export function giftCardApp(charge: Charge, log: (err: unknown) => void): Hono {
	const app = new Hono();
	const attempts = new Map<string, { order: Order; answer: Promise<{ chargeId: string }> }>();

	app.post("/gift-cards", checkOrder, async (c) => {
		// Another server stands in front of this one. It checks who is asking and sets x-customer.
		const customer = c.req.header("x-customer");
		const key = c.req.header("idempotency-key");
		if (customer === undefined || key === undefined) return c.json({ error: "x-customer and idempotency-key are required" }, 400);
		const order = c.req.valid("json");

		const id = JSON.stringify([customer, key]);
		let attempt = attempts.get(id);
		if (attempt === undefined) {
			attempt = { order, answer: charge(customer, order).then((chargeId) => ({ chargeId })) };
			attempts.set(id, attempt);
			attempt.answer.catch(() => attempts.delete(id));
		} else if (attempt.order.cents !== order.cents || attempt.order.email !== order.email) {
			return c.json({ error: "this key was used for another order" }, 422);
		}
		return c.json(await attempt.answer, 201);
	});

	app.onError((err, c) => {
		log(err);
		return c.json({ error: "the payment failed" }, 502);
	});
	return app;
}
