import assert from "node:assert/strict";
import { test } from "node:test";
import { pay, charge } from "./code.ts";

function database(cents: number) {
	const rows = new Map([["school", { id: "school", cents }]]);
	return {
		rows,
		load: async (id: string) => ({ ...rows.get(id)! }),
		save: async (account: { id: string; cents: number }) => {
			rows.set(account.id, account);
		},
	};
}

test("one of two payments in the same moment is lost", async () => {
	const db = database(10_000);
	await Promise.all([pay(db, "school", 3000), pay(db, "school", 2000)]);
	assert.equal(db.rows.get("school")?.cents, 8000, "both together cost 5000");
});

test("one after the other, both count", async () => {
	const db = database(10_000);
	await pay(db, "school", 3000);
	await pay(db, "school", 2000);
	assert.equal(db.rows.get("school")?.cents, 5000);
	assert.throws(() => charge({ id: "school", cents: 1 }, 2), /not enough/);
});
