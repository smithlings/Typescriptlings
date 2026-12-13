import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import { verifySignature } from "./signature.ts";

const secret = "whsec_test_only";
const body = '{"id":"evt_1","type":"invoice.paid"}';
const good = createHmac("sha256", secret).update(body).digest("hex");

test("a correct signature is accepted", () => {
	assert.equal(verifySignature(body, good, secret), true);
});

test("a signature for a different body is refused", () => {
	assert.equal(verifySignature(body.replace("evt_1", "evt_2"), good, secret), false);
});

test("short, empty and non-hex signatures are refused without throwing", () => {
	for (const sig of [good.slice(0, 10), "", "not-hex-at-all"]) {
		assert.equal(verifySignature(body, sig, secret), false, `signature ${JSON.stringify(sig)} should be refused, not throw`);
	}
});
