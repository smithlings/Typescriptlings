import assert from "node:assert/strict";
import { test } from "node:test";
import { refusesOldVoucher } from "./code.ts";

const expired = (): number => {
	throw new Error("this voucher has expired");
};

test("it is green for a shop that takes the old voucher", () => {
	assert.doesNotThrow(() => refusesOldVoucher(expired));
	assert.doesNotThrow(() => refusesOldVoucher(() => 10));
	assert.throws(() => assert.throws(() => 10, /expired/), "assert.throws would have noticed");
});

test("it is red for an error with another text", () => {
	const broken = (): number => {
		throw new Error("no such table");
	};
	assert.throws(() => refusesOldVoucher(broken), { code: "ERR_ASSERTION" });
});
