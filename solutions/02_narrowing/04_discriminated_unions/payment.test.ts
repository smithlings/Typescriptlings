import assert from "node:assert/strict";
import { test } from "node:test";
import { describe } from "./payment.ts";

test("each payment method is described with its own details", () => {
	assert.equal(describe({ method: "card", cardLast4: "4242" }), "card ending 4242");
	assert.equal(describe({ method: "bank", iban: "DE89370400440532013000" }), "bank transfer from DE89…");
	assert.equal(describe({ method: "voucher", code: "WELCOME10" }), "voucher WELCOME10");
});
