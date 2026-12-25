import assert from "node:assert/strict";
import { test } from "node:test";
import { balance, type Entry, settled } from "./ledger.ts";

const entry = (amount: string): Entry => ({ note: "", amount });

test("a ledger that was paid in full is settled", () => {
	for (const amounts of [
		["0.10", "0.20", "-0.30"],
		["19.99", "0.01", "-20.00"],
		["4.35", "1.10", "-5.45"],
		["0.70", "0.10", "-0.80"],
	]) {
		const ledger = amounts.map(entry);
		assert.equal(settled(ledger), true, `${amounts.join(", ")} adds up to nothing, but the account is not settled`);
		assert.equal(balance(ledger), "$0.00", `${amounts.join(", ")} shows a balance of ${balance(ledger)}`);
	}
});

test("a ledger with money still owed is not settled", () => {
	const ledger = ["0.10", "0.20", "-0.29"].map(entry);
	assert.equal(settled(ledger), false);
	assert.equal(balance(ledger), "$0.01");
	assert.equal(settled([entry("5.00")]), false);
});

test("an overpaid ledger shows a negative balance", () => {
	assert.equal(balance(["1.00", "-1.25"].map(entry)), "$-0.25");
});

test("an empty ledger is settled", () => {
	assert.equal(settled([]), true);
	assert.equal(balance([]), "$0.00");
});
