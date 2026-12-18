// The support desk refunds an order from the customer's page. The page
// posts to /customers/<customer>/orders/<order>/refund; the app checks the
// order belongs to that customer, marks it refunded and sends the agent
// back to the page with 303.
//
// Agents report that every refund answers 404 "no such order", though the
// order is right there on the customer's page.
//
// Done when: the app from `createApp` refunds an `OrderBook` order of that
// customer, answers 404 for another customer's order or an unknown one, and
// swapping a `CustomerId` and an `OrderId` does not compile.
import { Hono } from "hono";

export type CustomerId = string & { readonly __brand: "CustomerId" };
export type OrderId = string & { readonly __brand: "OrderId" };

export interface Order {
	id: OrderId;
	customer: CustomerId;
	refunded: boolean;
}

export class OrderBook {
	readonly #orders = new Map<OrderId, Order>();

	add(id: string, customer: string): void {
		this.#orders.set(id as OrderId, { id: id as OrderId, customer: customer as CustomerId, refunded: false });
	}

	get(id: string): Order | undefined {
		return this.#orders.get(id as OrderId);
	}

	/** Refunds the order if it belongs to the customer; false when it does not. */
	refund(order: OrderId, customer: CustomerId): boolean {
		const found = this.#orders.get(order);
		if (found === undefined || found.customer !== customer) return false;
		found.refunded = true;
		return true;
	}
}

export function createApp(book: OrderBook): Hono {
	const app = new Hono();
	app.post("/customers/:customer/orders/:order/refund", (c) => {
		const customer = c.req.param("customer") as CustomerId;
		const order = c.req.param("order") as OrderId;
		if (!book.refund(order, customer)) return c.text("no such order", 404);
		return c.redirect(`/customers/${customer}`, 303);
	});
	return app;
}
