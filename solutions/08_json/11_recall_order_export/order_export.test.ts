import assert from "node:assert/strict";
import { test } from "node:test";
import { summarize } from "./order_export.ts";

test("an exported order is summarised with its total", () => {
	const text = '{"orderId":"ord_1","lines":[{"sku":"MUG-1","cents":1200},{"sku":"TEE-42","cents":2500}]}';
	assert.deepEqual(summarize(text), { orderId: "ord_1", lineCount: 2, totalCents: 3700 });
});

test("an order whose lines were all refunded away is summarised too", () => {
	let got: unknown;
	assert.doesNotThrow(() => {
		got = summarize('{"orderId":"ord_2","lines":[]}');
	}, "an order with an empty lines array threw");
	assert.deepEqual(got, { orderId: "ord_2", lineCount: 0, totalCents: 0 });
});

test("an export of the wrong shape is refused", () => {
	for (const text of ['{"orderId":"ord_3"}', '{"orderId":"ord_4","lines":[{"sku":"MUG-1","cents":"12"}]}', "[]"]) {
		assert.throws(() => summarize(text), /order export/, `${text} was accepted`);
	}
});
