import assert from "node:assert/strict";
import { test } from "node:test";
import type { Child, Invoice } from "./invoices.ts";
import { monthlyRun } from "./run.ts";

const mia: Child = { id: 1, email: "mia@example.com", born: "2021-02-11", days: 20 };
const ali: Child = { id: 2, email: "ali@example.com", born: "2020-09-30", days: 12 };
const baby: Child = { id: 3, email: "zoe@example.com", born: "2025-11-02", days: 10 };

function nursery(...children: Child[]) {
	const saved: Invoice[] = [];
	const sent: Invoice[] = [];
	const deps = {
		store: { children: () => children, save: (invoice: Invoice) => void saved.push(invoice) },
		send: async (invoice: Invoice) => void sent.push(invoice),
		log: () => {},
		pause: async () => {},
	};
	return { saved, sent, deps };
}

test("each family gets its invoice, and it is saved", async () => {
	const { deps, sent, saved } = nursery(mia, ali);
	await monthlyRun(deps, "2026-05");
	assert.deepEqual(sent.map((invoice) => invoice.cents), [84_000, 50_400]);
	assert.deepEqual(saved, sent);
	assert.equal(sent[1]?.number, (sent[0]?.number ?? 0) + 1);
});

test("a small child costs more", async () => {
	const { deps, sent } = nursery(baby);
	await monthlyRun(deps, "2026-05");
	assert.equal(sent[0]?.cents, 56_000);
});

test("when the mail server is down for a moment, the run starts again", async () => {
	const { deps, sent } = nursery(mia, ali);
	let down = true;
	const send = async (invoice: Invoice): Promise<void> => {
		if (down) {
			down = false;
			throw new Error("connection refused");
		}
		await deps.send(invoice);
	};
	await monthlyRun({ ...deps, send }, "2026-05");
	assert.deepEqual(sent.map((invoice) => invoice.childId), [1, 2]);
});
