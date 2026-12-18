import assert from "node:assert/strict";
import { test } from "node:test";
import { type AuditEvent, firstFlagged } from "./audit.ts";

function* events(count: number, pulled: { n: number }): Generator<AuditEvent> {
	for (let i = 1; i <= count; i++) {
		pulled.n++;
		yield { id: `evt_${i}`, flagged: i % 4 === 0 };
	}
}

test("the first flagged ids are returned in order", () => {
	assert.deepEqual(firstFlagged(events(100, { n: 0 }), 3), ["evt_4", "evt_8", "evt_12"]);
});

test("reading stops at the last match needed", () => {
	const pulled = { n: 0 };
	firstFlagged(events(100_000, pulled), 3);
	assert.equal(pulled.n, 12, `read ${pulled.n} events to find 3: spreading into an array reads them all`);
});
