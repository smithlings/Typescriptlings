import assert from "node:assert/strict";
import { test } from "node:test";
import { giftSet, reserveFromPage } from "./order.ts";

test("each gift set has its own lines", () => {
	assert.deepEqual(giftSet("balcony"), [
		{ sku: "IVY-3", pieces: 12 },
		{ sku: "SOIL-1", pieces: 4 },
	]);
	assert.deepEqual(giftSet("herbs"), [
		{ sku: "MINT-1", pieces: 6 },
		{ sku: "THYME-2", pieces: 6 },
	]);
	assert.deepEqual(giftSet("pond"), [{ sku: "LILY-9", pieces: 3 }]);
});

test("the page reserves plants, and never a wrong number of them", () => {
	const stock = new Map([["IVY-3", 40]]);
	assert.deepEqual(reserveFromPage(stock, "IVY-3", 12), new Map([["IVY-3", 28]]));
	assert.equal(stock.get("IVY-3"), 40, "the stock that the caller passed in was changed");
	for (const wrong of [-3, 0, 1.5, 501, Number.NaN]) assert.throws(() => reserveFromPage(stock, "IVY-3", wrong), RangeError);
});
