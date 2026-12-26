// Checks from the second attack on this exercise. Run them with node --test on this file.
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { Payments } from "../payments.ts";

const paid = { id: "e1", orderId: "o1", type: "paid", amountCents: 4200, createdAt: 100 } as const;
test("probe: paid, restart, then the order is saved (early_events_only_in_memory)", () => {
	const db = new DatabaseSync(":memory:");
	new Payments(db).receive(paid);
	const next = new Payments(db);
	next.place("o1", 4200);
	assert.equal(next.page("o1")?.status, "paid");
});
test("probe: a second try that failed a second after paid (the_newest_time_first)", () => {
	const p = new Payments(new DatabaseSync(":memory:"));
	p.place("o1", 4200);
	p.receive(paid);
	p.receive({ ...paid, id: "e2", type: "failed", createdAt: 101 });
	assert.equal(p.page("o1")?.status, "paid");
});
