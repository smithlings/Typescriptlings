import assert from "node:assert/strict";
import { test } from "node:test";
import type { Child, Invoice } from "./invoices.ts";
import { monthlyRun } from "./run.ts";

const mia: Child = { id: 1, email: "mia@example.com", born: "2021-02-11", days: 20 };
const ali: Child = { id: 2, email: "ali@example.com", born: "2020-09-30", days: 12 };

function nursery(...children: Child[]) {
	const saved: Invoice[] = [];
	const sent: Invoice[] = [];
	const deps = {
		store: { children: () => children, save: (invoice: Invoice) => void saved.push(invoice) },
		send: async (invoice: Invoice) => void sent.push(invoice),
		log: () => {},
	};
	return { saved, sent, deps };
}

test("each family gets its invoice, and it is saved", async () => {
	const { deps, sent, saved } = nursery(mia, ali);
	await monthlyRun(deps, "2026-05");
	assert.deepEqual(sent.map((invoice) => invoice.cents), [84_000, 50_400]);
	assert.deepEqual(saved, sent);
});
