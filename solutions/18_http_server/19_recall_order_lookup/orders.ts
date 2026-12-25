// The order lookup of a shop API. A repository reads an order from the
// store, and when the read fails it throws an error naming the order it
// was loading. app.onError turns errors into responses: when a NotFoundError
// is behind the failure the client gets 404, anything else is a 500 with a
// generic body, and the reason is logged for the on-call engineer.
//
// Clients asking for an order that does not exist get a 500 instead of a
// 404. The on-call log for a real outage reads only "load order o42", with
// nothing about what went wrong.
//
// Done when: `orderApp` answers GET /orders/:id with the `Order` from its
// `Store`, 404 when the store throws `NotFoundError`, and 500 for any other
// failure, logging an error whose message is "load order <id>" and whose
// cause is the store's error.
import { Hono } from "hono";

export class NotFoundError extends Error {
	override name = "NotFoundError";
}

export interface Order {
	id: string;
	total: number;
}

export interface Store {
	get(id: string): Promise<Order>;
}

async function loadOrder(store: Store, id: string): Promise<Order> {
	try {
		return await store.get(id);
	} catch (err) {
		throw new Error(`load order ${id}`, { cause: err });
	}
}

export function orderApp(store: Store, log: (err: Error) => void): Hono {
	const app = new Hono();

	app.get("/orders/:id", async (c) => c.json(await loadOrder(store, c.req.param("id"))));

	app.onError((err, c) => {
		if (err.cause instanceof NotFoundError) return c.json({ error: "order not found" }, 404);
		log(err);
		return c.json({ error: "something went wrong" }, 500);
	});
	return app;
}
