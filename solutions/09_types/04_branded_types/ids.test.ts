import assert from "node:assert/strict";
import { test } from "node:test";
import { cancelOrder, orderId, orderIdsIn, ordersOf, userId } from "./ids.ts";

test("an order id cancels its order", () => {
	assert.equal(cancelOrder(orderId("ord_1")), "DELETE /orders/ord_1");
	assert.throws(() => orderId("usr_1"), TypeError);
});

test("a list of order ids cancels each order", () => {
	const want = ["DELETE /orders/ord_1", "DELETE /orders/ord_42"];
	assert.deepEqual(orderIdsIn("ord_1,ord_42").map(cancelOrder), want);
	assert.deepEqual(orderIdsIn("ord_1, ord_42").map(cancelOrder), want, 'a user pasted "ord_1, ord_42", with a space');
});

test("a list with an id that is not an order's is refused", () => {
	assert.throws(() => orderIdsIn("ord_1,usr_7"), TypeError, "usr_7 came out of orderIdsIn as an order id, although orderId refuses it");
});

test("a user id lists that user's orders", () => {
	assert.equal(ordersOf(userId("usr_1")), "GET /users/usr_1/orders");
});

test("the two kinds of id do not mix, and neither is just any string", () => {
	// @ts-expect-error: a UserId is not an OrderId
	cancelOrder(userId("usr_1"));
	// @ts-expect-error: a string nobody checked is not an OrderId
	cancelOrder("ord_1");
	// @ts-expect-error: an OrderId is not a UserId
	ordersOf(orderId("ord_1"));
	// @ts-expect-error: the ids in a list are OrderIds too
	orderIdsIn("ord_1").map(ordersOf);
});
