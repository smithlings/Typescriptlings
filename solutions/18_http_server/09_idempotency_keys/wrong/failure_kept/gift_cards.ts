// Wrong: keeps the promise of a failed charge, so the order can never be paid
// Caught by: an order whose charge failed can be sent again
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
		// The gateway in front of this server checks the token and sets x-customer.
		const customer = c.req.header("x-customer");
		const key = c.req.header("idempotency-key");
		if (customer === undefined || key === undefined) return c.json({ error: "x-customer and idempotency-key are required" }, 400);
		const order = c.req.valid("json");

		const id = JSON.stringify([customer, key]);
		let attempt = attempts.get(id);
		if (attempt === undefined) {
			attempt = { order, answer: charge(customer, order).then((chargeId) => ({ chargeId })) };
			attempts.set(id, attempt);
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
