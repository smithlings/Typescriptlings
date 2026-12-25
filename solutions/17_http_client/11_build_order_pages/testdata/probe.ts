// Checks from the second attack on this exercise. Run them with node --test on this file.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { type TestContext, test } from "node:test";
import { type Order, orders } from "../orders.ts";

const good = { id: 1, buyer: { name: "Ines", email: null }, total_cents: 100, placed_at: "2026-11-28T09:14:00Z" };
async function serve(t: TestContext, ...pages: unknown[]) {
	let n = 0;
	const server = createServer((_q, r) => r.end(JSON.stringify(pages[n++] ?? { items: [], next_cursor: null })));
	await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
	t.after(() => {
		server.close();
		server.closeAllConnections();
	});
	return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}
const one = async (t: TestContext, item: unknown) =>
	Array.fromAsync(orders(await serve(t, { items: [item], next_cursor: null }), { since: "x" }));
test("probe: placed_at null (null_date_is_1970)", (t) => assert.rejects(one(t, { ...good, placed_at: null }), /placed_at/));
test("probe: buyer without name (buyer_without_a_name)", (t) =>
	assert.rejects(one(t, { ...good, buyer: { email: null } }), /\b(name|buyer)\b/));
test("probe: no gift_note (wants_a_gift_note)", async (t) => assert.equal((await one(t, good)).length, 1));
test("probe: a new field (refuses_new_fields)", async (t) => assert.equal((await one(t, { ...good, currency: "EUR" })).length, 1));
test("probe: empty cursor is not the end (empty_cursor_is_the_end)", async (t) => {
	const base = await serve(t, { items: [good], next_cursor: "" }, { items: [{ ...good, id: 2 }], next_cursor: null });
	const got = await Array.fromAsync(orders(base, { since: "x" })).catch((e: unknown) => e);
	assert.ok(Error.isError(got) || (got as Order[]).length === 2, "one page is missing without a word");
});
test("probe: abort between two orders of the last page (signal_only_in_fetch)", async (t) => {
	const base = await serve(t, { items: [good, { ...good, id: 2 }], next_cursor: null });
	const stop = new AbortController();
	const reason = new Error("night is over");
	const seen: number[] = [];
	await assert.rejects(async () => {
		for await (const o of orders(base, { since: "x", signal: stop.signal })) {
			seen.push(o.id);
			stop.abort(reason);
		}
	}, reason);
	assert.deepEqual(seen, [1]);
});
