import assert from "node:assert/strict";
import { test } from "node:test";
import { type CustomerId, createApp, OrderBook, type OrderId } from "./refunds.ts";

function shop(): OrderBook {
	const book = new OrderBook();
	book.add("ord_1001", "cus_ada");
	book.add("ord_1002", "cus_ada");
	book.add("ord_2001", "cus_grace");
	return book;
}

const refund = (book: OrderBook, customer: string, order: string) =>
	createApp(book).request(`/customers/${customer}/orders/${order}/refund`, { method: "POST" });

test("an order of that customer is refunded", async () => {
	const cases: [string, string][] = [
		["cus_ada", "ord_1002"],
		["cus_grace", "ord_2001"],
	];
	for (const [customer, order] of cases) {
		const book = shop();
		const res = await refund(book, customer, order);
		assert.equal(res.status, 303, `refunding ${order} for ${customer} answered ${res.status}, want 303`);
		assert.equal(res.headers.get("location"), `/customers/${customer}`);
		assert.equal(book.get(order)?.refunded, true, `${order} was not marked refunded`);
	}
});

test("another customer's order is not refunded", async () => {
	const book = shop();
	const res = await refund(book, "cus_grace", "ord_1001");
	assert.equal(res.status, 404, `refunding Ada's order from Grace's page answered ${res.status}, want 404`);
	assert.equal(book.get("ord_1001")?.refunded, false);
});

test("an unknown order is not found", async () => {
	assert.equal((await refund(shop(), "cus_ada", "ord_9999")).status, 404);
});

test("a customer id and an order id cannot be swapped", () => {
	const book = shop();
	const customer = "cus_ada" as CustomerId;
	const order = "ord_1001" as OrderId;
	// @ts-expect-error: a customer id is not an order id
	const swapped: OrderId = customer;
	assert.equal(swapped, "cus_ada");
	assert.equal(book.refund(order, customer), true);
});
