import assert from "node:assert/strict";
import { test } from "node:test";
import { chunks } from "./chunks.ts";

/** A source of n log lines that counts how many were read. */
function lines(n: number): { source: Iterable<string>; read: () => number } {
	let read = 0;
	function* source(): Generator<string> {
		for (let i = 1; i <= n; i++) {
			read++;
			yield `GET /health 200 line=${i}`;
		}
	}
	return { source: source(), read: () => read };
}

test("items are grouped into chunks, with a short last chunk", () => {
	assert.deepEqual([...chunks([1, 2, 3, 4, 5], 2)], [[1, 2], [3, 4], [5]]);
});

test("taking the first chunk reads only that much of the source", () => {
	const log = lines(100_000);
	const first = chunks(log.source, 10).next().value;
	assert.equal(first?.length, 10);
	assert.equal(log.read(), 10, `read ${log.read()} lines of the source to produce one chunk of 10, want 10`);
});
