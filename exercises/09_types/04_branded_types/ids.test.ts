import assert from "node:assert/strict";
import { test } from "node:test";
import { cancelOrder, orderId, userId } from "./ids.ts";

test("an order id cancels its order", () => {
	assert.equal(cancelOrder(orderId("ord_1")), "DELETE /orders/ord_1");
});

test("a user id cannot be passed as an order id", () => {
	// @ts-expect-error: a UserId is not an OrderId
	cancelOrder(userId("usr_1"));
});
