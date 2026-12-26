import assert from "node:assert/strict";
import crypto, { createHmac } from "node:crypto";
import { syncBuiltinESMExports } from "node:module";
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

test("the right signature with something after it is refused", () => {
	for (const extra of ["zz", "00", " ", "\n"]) {
		assert.equal(
			verifySignature(body, good + extra, secret),
			false,
			`the right signature followed by ${JSON.stringify(extra)} was accepted`,
		);
	}
});

test("the comparison takes the same time for every wrong guess", (t) => {
	const compare = t.mock.method(crypto, "timingSafeEqual");
	syncBuiltinESMExports();
	try {
		const wrong = `${good.slice(0, -1)}${good.endsWith("0") ? "1" : "0"}`;
		assert.equal(verifySignature(body, wrong, secret), false, "a signature with a wrong last digit was accepted");
		assert.ok(compare.mock.callCount() > 0, "a signature with only its last digit wrong was compared without crypto.timingSafeEqual");
	} finally {
		compare.mock.restore();
		syncBuiltinESMExports();
	}
});
