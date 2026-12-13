import assert from "node:assert/strict";
import { test } from "node:test";
import { allInvoices, type Invoice } from "./invoices.ts";

async function* pages(): AsyncGenerator<Invoice[]> {
	yield [
		{ id: "in_1", totalCents: 1200 },
		{ id: "in_2", totalCents: 800 },
	];
	yield [{ id: "in_3", totalCents: 50 }];
	yield [];
}

test("every page is collected, in order", async () => {
	assert.deepEqual(
		(await allInvoices(pages())).map((i) => i.id),
		["in_1", "in_2", "in_3"],
	);
});
