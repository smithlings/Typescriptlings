import assert from "node:assert/strict";
import { test } from "node:test";
import { formatPrice } from "./price.ts";

test("prices follow the reader's conventions", () => {
	assert.equal(formatPrice(123456, "USD", "en-US"), "$1,234.56");
	assert.equal(formatPrice(123456, "EUR", "de-DE"), "1.234,56 €", "German puts the symbol last, after a no-break space");
	assert.equal(formatPrice(12345678, "INR", "en-IN"), "₹1,23,456.78", "Indian grouping is lakhs and crores");
});

test("the smallest unit is not a hundredth everywhere", () => {
	assert.equal(formatPrice(1500, "JPY", "ja-JP"), "￥1,500", "there is nothing smaller than one yen");
	assert.equal(formatPrice(1500, "KWD", "en-US"), "KWD\u00a01.500", "a dinar has 1000 fils");
});

test("no currency loses a digit or gets one more", () => {
	for (const currency of Intl.supportedValuesOf("currency")) {
		const text = formatPrice(123456, currency, "en-US");
		assert.equal(text.replace(/\D/g, ""), "123456", `123456 of the smallest unit of ${currency} became ${text}`);
	}
});
