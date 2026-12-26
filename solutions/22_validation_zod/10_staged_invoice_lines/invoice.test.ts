import assert from "node:assert/strict";
import { test } from "node:test";
import { checkInvoice } from "./invoice.ts";

const form = (line: object, customer: unknown = "Okafor") => ({ customer, lines: [line] });
const table = { text: "Oak table", cents: 45_000 };

test("a good form gives the invoice", () => {
	assert.deepEqual(checkInvoice(form(table)), { ok: true, invoice: form(table) });
	const free = form({ text: "Repaired a drawer", cents: 0 }, "x".repeat(80));
	assert.deepEqual(checkInvoice(free), { ok: true, invoice: free }, "0 cents and 80 characters are fine");
	const spaces = form({ ...table, text: " Oak table" }, " Okafor ");
	assert.deepEqual(checkInvoice(spaces), { ok: true, invoice: spaces }, "the texts come back as they were sent");
});

test("every wrong field has its message", () => {
	assert.deepEqual(checkInvoice(form({ text: "", cents: null }, "")), {
		ok: false,
		errors: { customer: "Who is it for?", "lines.0.text": "What did you do?", "lines.0.cents": "Enter an amount" },
	});
	assert.deepEqual(checkInvoice(form({ ...table, text: "   " }, "  ")), {
		ok: false,
		errors: { customer: "Who is it for?", "lines.0.text": "What did you do?" },
	});
	for (const customer of ["x".repeat(81), `${"x".repeat(80)} `]) {
		assert.deepEqual(checkInvoice(form(table, customer)), { ok: false, errors: { customer: "At most 80 characters" } });
	}
	for (const cents of [-1, 12.5, "450"]) {
		assert.deepEqual(checkInvoice(form({ ...table, cents })), { ok: false, errors: { "lines.0.cents": "Enter an amount" } });
	}
});

test("something that is no form is refused and does not throw", () => {
	for (const body of [null, undefined, "", [], {}, { customer: "Okafor", lines: null }, form(table, 7), form({ ...table, text: 7 })]) {
		const checked = checkInvoice(body);
		assert.ok(!checked.ok && Object.keys(checked.errors).length > 0, JSON.stringify(body));
	}
	for (const line of [null, 7, "table", []]) {
		assert.equal(checkInvoice({ customer: "Okafor", lines: [line] }).ok, false, `${JSON.stringify(line)} is no line`);
	}
});
