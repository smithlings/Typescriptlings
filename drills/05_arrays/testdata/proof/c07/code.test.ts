import assert from "node:assert/strict";
import { test } from "node:test";
import { winner } from "./code.ts";

test("equal bids stay equal, and the earlier one wins", () => {
	for (let cents = 1; cents < 5000; cents++) {
		const typed = (cents / 100).toFixed(2);
		const next = ((cents + 1) / 100).toFixed(2);
		const bids = [
			{ guest: "first", euros: Number(typed) },
			{ guest: "second", euros: Number(typed) },
		];
		assert.equal(winner(bids), "first");
		assert.equal(winner([...bids, { guest: "third", euros: Number(next) }]), "third");
	}
});
