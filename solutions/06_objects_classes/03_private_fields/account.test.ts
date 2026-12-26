import assert from "node:assert/strict";
import { test } from "node:test";
import { Account } from "./account.ts";

test("deposits and withdrawals change the balance", () => {
	const a = new Account();
	a.deposit(500);
	a.withdraw(200);
	assert.equal(a.balanceCents, 300);
});

test("the balance cannot be set from outside, even past the compiler", () => {
	const a = new Account();
	assert.throws(
		() => {
			(a as unknown as { balanceCents: number }).balanceCents = 1_000_000;
		},
		TypeError,
		"code outside the class set balanceCents without deposit or withdraw",
	);
	assert.deepEqual(Object.keys(a), [], "Object.keys(account) listed the balance, so outside code can see and change it");
});
