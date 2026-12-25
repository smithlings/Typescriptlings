// Wrong: lets every repeat that waited for a failed charge start one of its own
// Caught by: a failed charge is tried again only once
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
		const known = attempts.get(id);
		if (known !== undefined) {
			if (known.order.cents !== order.cents || known.order.email !== order.email)
				return c.json({ error: "this key was used for another order" }, 422);
			const earlier = await known.answer.catch(() => undefined);
			if (earlier !== undefined) return c.json(earlier, 201);
		}
		const answer = charge(customer, order).then((chargeId) => ({ chargeId }));
		attempts.set(id, { order, answer });
		return c.json(await answer, 201);
	});

	app.onError((err, c) => {
		log(err);
		return c.json({ error: "the payment failed" }, 502);
	});
	return app;
}
