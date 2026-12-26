import assert from "node:assert/strict";
import { test } from "node:test";
import { type SlowQuery, worstBy } from "./report.ts";

const log: SlowQuery[] = [
	{ sql: "SELECT * FROM invoices WHERE customer_id = $1", durationMs: 120, rowsScanned: 90_000, calls: 4 },
	{ sql: "UPDATE sessions SET seen_at = now()", durationMs: 15, rowsScanned: 1, calls: 9000 },
	{ sql: "SELECT count(*) FROM events", durationMs: 2400, rowsScanned: 3_000_000, calls: 1 },
];

test("the worst queries by duration come first", () => {
	assert.deepEqual(
		worstBy(log, "durationMs", 2).map((q) => q.durationMs),
		[2400, 120],
	);
});

test("the worst by calls", () => {
	assert.equal(worstBy(log, "calls", 1)[0]?.calls, 9000);
});

test("a misspelled column does not compile", () => {
	// @ts-expect-error: there is no column "durationMS"; it must not compile
	const got = worstBy(log, "durationMS", 3);
	assert.ok(got.length <= 3);
});
