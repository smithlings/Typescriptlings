import assert from "node:assert/strict";
import { test } from "node:test";
import { parseOrder, toPayload } from "./orders.ts";

const id = 1234567890123456789n;

test("the order id is sent as an exact number", () => {
	assert.equal(
		toPayload({ id, totalCents: 4990 }),
		'{"id":1234567890123456789,"totalCents":4990}',
		"the id must be a JSON number with every digit kept, not rounded and not quoted",
	);
});

test("an order read back has the same id", () => {
	const order = parseOrder('{"id":1234567890123456789,"totalCents":4990}');
	assert.equal(order.id, id, `got ${order.id}: the last digits were rounded before they became a bigint`);
	assert.equal(order.totalCents, 4990);
});

test("small ids round-trip too", () => {
	assert.deepEqual(parseOrder(toPayload({ id: 42n, totalCents: 0 })), { id: 42n, totalCents: 0 });
});
