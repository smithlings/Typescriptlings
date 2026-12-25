import assert from "node:assert/strict";
import { test } from "node:test";
import { checkInvoice } from "./invoice.ts";

// Stage 2: the page has a button for more lines now. An invoice without any line gets
// "Add a line" at `lines`.
//
// A line can also have a discount in percent, and then the carpenter has to say why. The
// page sends two new fields with each line: `discount`, a whole number from 0 to 100
// or null, and `reason`, a text. Older forms have neither.
//  - A wrong discount gets "Enter a number from 0 to 100".
//  - A discount without a reason gets "Why is it cheaper?" at the reason. 0 is no discount.
//
// The mistakes of all lines are shown at the same time. Only the reason of a line may wait
// until the other fields of that line are right.

const good = { text: "Oak table", cents: 45_000, discount: null, reason: "" };
const invoice = (...lines: object[]) => ({ customer: "Okafor", lines });

test("stage 2: many lines, with and without a discount", () => {
	for (const form of [
		invoice(good, { text: "Chair", cents: 9_900, discount: 10, reason: "a scratch" }, { text: "Glue", cents: 300 }),
		invoice({ ...good, discount: 0 }),
		invoice({ ...good, discount: 100, reason: "my mother" }),
	]) {
		assert.deepEqual(checkInvoice(form), { ok: true, invoice: form });
	}
});

test("stage 2: a mistake is shown at its own line", () => {
	assert.deepEqual(checkInvoice(invoice(good, { ...good, text: "" }, good, { ...good, cents: null })), {
		ok: false,
		errors: { "lines.1.text": "What did you do?", "lines.3.cents": "Enter an amount" },
	});
});

test("stage 2: an invoice needs a line", () => {
	assert.deepEqual(checkInvoice(invoice()), { ok: false, errors: { lines: "Add a line" } });
});

test("stage 2: a discount goes from 0 to 100", () => {
	for (const discount of [-1, 101, 2.5, "10"]) {
		assert.deepEqual(checkInvoice(invoice(good, { ...good, discount, reason: "a scratch" })), {
			ok: false,
			errors: { "lines.1.discount": "Enter a number from 0 to 100" },
		});
	}
});

test("stage 2: a discount without a reason is asked for one, at the reason", () => {
	for (const line of [
		{ ...good, discount: 10 },
		{ ...good, discount: 10, reason: "  " },
		{ text: "Chair", cents: 9_900, discount: 10 },
	]) {
		assert.deepEqual(checkInvoice(invoice(good, line)), { ok: false, errors: { "lines.1.reason": "Why is it cheaper?" } });
	}
});

test("stage 2: a reason is a text", () => {
	assert.equal(checkInvoice(invoice({ ...good, discount: 10, reason: 7 })).ok, false);
});

test("stage 2: a missing reason is shown together with mistakes elsewhere", () => {
	const form = { ...invoice({ ...good, discount: 10 }, { ...good, cents: null }), customer: "" };
	assert.deepEqual(checkInvoice(form), {
		ok: false,
		errors: { customer: "Who is it for?", "lines.0.reason": "Why is it cheaper?", "lines.1.cents": "Enter an amount" },
	});
});
