import assert from "node:assert/strict";
import { test } from "node:test";
import { Repository } from "./repository.ts";

interface Order {
	id: string;
	status: "pending" | "paid";
	totalCents: number;
}

test("rows are saved by id and filtered by field", () => {
	const orders = new Repository<Order>();
	orders.save({ id: "o1", status: "paid", totalCents: 500 });
	orders.save({ id: "o2", status: "pending", totalCents: 900 });
	orders.save({ id: "o1", status: "paid", totalCents: 700 });
	const paid: Order[] = orders.where("status", "paid");
	assert.deepEqual(paid, [{ id: "o1", status: "paid", totalCents: 700 }]);
});

test("changing the list from all() does not change the repository", () => {
	const orders = new Repository<Order>();
	orders.save({ id: "o1", status: "paid", totalCents: 500 });
	orders.all().pop();
	assert.equal(orders.all().length, 1);
});

test("a wrong field or value type does not compile", () => {
	const orders = new Repository<Order>();
	// @ts-expect-error: "state" is not a field of Order
	orders.where("state", "paid");
	// @ts-expect-error: "shipped" is not an Order status
	orders.where("status", "shipped");
});

test("only entities with an id can be stored", () => {
	// @ts-expect-error: a repository needs rows with a string id
	new Repository<{ name: string }>();
});
