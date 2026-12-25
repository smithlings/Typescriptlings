import assert from "node:assert/strict";
import { test } from "node:test";
import { nextNumber } from "../after/db.ts";
import { type Child, type Invoice, invoiceFor } from "../after/invoices.ts";
import { monthlyRun } from "../after/run.ts";

const child = (id: number, born = "2021-02-11"): Child => ({ id, email: `${id}@example.com`, born, days: 10 });

function nursery(count: number) {
	const saved: Invoice[] = [];
	const sent: Invoice[] = [];
	const log: string[] = [];
	return {
		saved,
		sent,
		log,
		deps: {
			store: { children: () => Array.from({ length: count }, (_, i) => child(i + 1)), save: (i: Invoice) => void saved.push(i) },
			send: async (i: Invoice) => void sent.push(i),
			log: (line: string) => void log.push(line),
			pause: async () => {},
		},
	};
}

test("when the fourth mail fails once, three families get two invoices", async () => {
	const { deps, sent, saved } = nursery(5);
	let calls = 0;
	const send = async (invoice: Invoice): Promise<void> => {
		if (++calls === 4) throw new Error("connection lost");
		await deps.send(invoice);
	};
	await monthlyRun({ ...deps, send }, "2026-05");
	assert.deepEqual(sent.map((i) => i.childId), [1, 2, 3, 1, 2, 3, 4, 5]);
	assert.equal(saved.length, 8, "and the books count them twice as well");
	assert.equal(new Set(sent.map((i) => i.number)).size, 8, "the second one has another number, so it looks like a new debt");
});

test("the same month costs less when the run is late", (t) => {
	const zoe = child(1, "2023-06-01");
	let today = "2026-05-31";
	t.mock.method(Temporal.Now, "plainDateISO", () => Temporal.PlainDate.from(today));
	assert.equal(invoiceFor(zoe, "2026-05", 1).cents, 56_000);
	today = "2026-06-01";
	assert.equal(invoiceFor(zoe, "2026-05", 1).cents, 42_000, "she was two on every day of May");
});

test("an invoice for April, asked for again, has the price of May", () => {
	assert.equal(invoiceFor(child(1, "2025-11-02"), "2026-04", 1).cents, 56_000, "it was 42_000 when the family paid");
});

test("a preview uses up real numbers", async () => {
	const { deps } = nursery(3);
	const before = nextNumber();
	await monthlyRun({ ...deps, store: { ...deps.store, save: () => {} }, send: async () => {} }, "2026-05");
	assert.equal(nextNumber(), before + 4);
});

test("a mail server that stays down is an error for the office", async () => {
	const { deps, log } = nursery(1);
	const send = async (): Promise<void> => {
		throw new Error("connection refused");
	};
	await assert.rejects(monthlyRun({ ...deps, send }, "2026-05"), /connection refused/);
	assert.equal(log.filter((line) => line.startsWith("attempt")).length, 3);
});
