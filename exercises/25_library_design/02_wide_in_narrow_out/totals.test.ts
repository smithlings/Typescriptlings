import assert from "node:assert/strict";
import { test } from "node:test";
import { type LineItem, summarize } from "./totals.ts";

const hosting: LineItem = { sku: "HOST-1", quantity: 2, unitCents: 1250 };
const support: LineItem = { sku: "SUP-1", quantity: 1, unitCents: 4000 };

test("an array of line items is summarized", () => {
	const totals = summarize([hosting, support, hosting]);
	const cents: number = totals.cents;
	assert.equal(cents, 9000);
	assert.equal(totals.lines, 3);
	assert.equal(totals.quantityBySku.get("HOST-1"), 4);
});

test("a readonly array from a config is accepted as it is", () => {
	const fixed: readonly LineItem[] = Object.freeze([support]);
	assert.equal(summarize(fixed).cents, 4000);
});

test("a Set of line items is accepted without copying it into an array", () => {
	const cart = new Set([hosting, support]);
	const totals = summarize(cart);
	assert.equal(totals.lines, 2, "a Set has no .length and no index access; got a different line count");
	assert.equal(totals.cents, 6500);
});

test("rows streamed from a generator are summarized", () => {
	function* rows(): Generator<LineItem> {
		yield hosting;
		yield support;
	}
	assert.equal(summarize(rows()).cents, 6500);
});
