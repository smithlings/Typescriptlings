import assert from "node:assert/strict";
import { test } from "node:test";
import { describe } from "./payment.ts";

test("each payment method is described with its own details", () => {
	assert.equal(describe({ method: "card", cardLast4: "4242" }), "card ending 4242");
	assert.equal(describe({ method: "bank", iban: "DE89370400440532013000" }), "bank transfer from DE89…");
	assert.equal(describe({ method: "voucher", code: "WELCOME10" }), "voucher WELCOME10");
});

test("a payment that also carries another kind's fields is described by what it is", () => {
	const all = { cardLast4: "4242", iban: "DE89370400440532013000", code: "WELCOME10" };
	const card = { method: "card" as const, ...all };
	const bank = { method: "bank" as const, ...all };
	const voucher = { method: "voucher" as const, ...all };
	assert.equal(describe(card), "card ending 4242", "a card payment that also has an iban and a code");
	assert.equal(describe(bank), "bank transfer from DE89…", "a bank payment that also has a cardLast4 and a code");
	assert.equal(describe(voucher), "voucher WELCOME10", "a voucher payment that also has a cardLast4 and an iban");
});
