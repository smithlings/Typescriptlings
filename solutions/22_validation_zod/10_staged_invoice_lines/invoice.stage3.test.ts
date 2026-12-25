import assert from "node:assert/strict";
import { test } from "node:test";
import * as invoices from "./invoice.ts";

// Stage 3: the carpenter wants to begin an invoice in the workshop and finish it in the
// evening. So the page has a second button, "Save as a draft".
//
// Write and export `checkDraft`. It takes the same form and answers in the same way, but a draft
// need not be complete: any field may be empty, there may be no line at all, and the
// reason for a discount can come later. What is filled in has to be right as before,
// with the same messages. `invoice` in the answer is the draft as it was sent, so that the
// page can show it again.
//
// `checkInvoice` stays as strict as it was.

type Checked = { ok: true; invoice: unknown } | { ok: false; errors: Record<string, string> };

// The cast lets this file compile before you have written the function.
const { checkDraft, checkInvoice } = invoices as unknown as Record<"checkDraft" | "checkInvoice", (form: unknown) => Checked>;

const empty = { text: "", cents: null, discount: null, reason: "" };

test("stage 3: a draft may be incomplete, and comes back as it was sent", () => {
	for (const form of [
		{ customer: "", lines: [] },
		{ customer: "", lines: [empty] },
		{ customer: "Okafor", lines: [{ ...empty, text: "Oak table" }, empty, { ...empty, cents: 0 }] },
		{ customer: " ", lines: [{ ...empty, discount: 10 }] },
		{ customer: "Okafor", lines: [{ text: "Glue", cents: null }] },
		{ customer: " Okafor ", lines: [{ ...empty, text: " Glue" }] },
	]) {
		assert.deepEqual(checkDraft(form), { ok: true, invoice: form });
	}
});

test("stage 3: what is filled in has to be right, in a draft too", () => {
	const form = { customer: "x".repeat(81), lines: [empty, { ...empty, cents: -5 }, { ...empty, discount: 101 }] };
	assert.deepEqual(checkDraft(form), {
		ok: false,
		errors: {
			customer: "At most 80 characters",
			"lines.1.cents": "Enter an amount",
			"lines.2.discount": "Enter a number from 0 to 100",
		},
	});
	for (const cents of ["450", 12.5]) {
		const errors = { "lines.0.cents": "Enter an amount" };
		assert.deepEqual(checkDraft({ customer: "", lines: [{ ...empty, cents }] }), { ok: false, errors });
	}
	assert.equal(checkDraft({ customer: 7, lines: [] }).ok, false, "7 is no name");
	for (const line of [
		{ ...empty, text: 7 },
		{ ...empty, reason: 7 },
	]) {
		assert.equal(checkDraft({ customer: "", lines: [line] }).ok, false, `${JSON.stringify(line)} has a number for a text`);
	}
	assert.equal(checkDraft(null).ok, false);
	for (const line of [null, 7, []]) {
		assert.equal(checkDraft({ customer: "", lines: [empty, line] }).ok, false, `${JSON.stringify(line)} is no line`);
	}
});

test("stage 3: a draft that is sent has to be complete", () => {
	const draft = checkDraft({ customer: "", lines: [empty, { ...empty, text: "Chair", cents: 9_900, discount: 10 }] });
	assert.ok(draft.ok);
	assert.deepEqual(checkInvoice(draft.invoice), {
		ok: false,
		errors: {
			customer: "Who is it for?",
			"lines.0.text": "What did you do?",
			"lines.0.cents": "Enter an amount",
			"lines.1.reason": "Why is it cheaper?",
		},
	});
	assert.deepEqual(checkInvoice({ customer: "Okafor", lines: [] }), { ok: false, errors: { lines: "Add a line" } });
});
