import assert from "node:assert/strict";
import { test } from "node:test";
import { formatPrice } from "./price.ts";

test("prices follow the reader's conventions", () => {
	assert.equal(formatPrice(123456, "USD", "en-US"), "$1,234.56");
	assert.equal(formatPrice(123456, "EUR", "de-DE"), "1.234,56 €", "German puts the symbol last, after a no-break space");
	assert.equal(formatPrice(12345678, "INR", "en-IN"), "₹1,23,456.78", "Indian grouping is lakhs and crores");
});
