import assert from "node:assert/strict";
import { test } from "node:test";
import { lend } from "./code.ts";

test("the desk does not wait, and a failing count is only logged", async (t) => {
	const log = t.mock.method(console, "error", () => {});
	const added: string[] = [];
	const counted = Promise.withResolvers<void>();
	const loans = { add: async (book: string) => void added.push(book) };
	await lend({ loans, stats: { count: () => counted.promise } }, "b1", "m1");
	assert.deepEqual(added, ["b1"]);
	counted.reject(new Error("down"));
	await new Promise(setImmediate);
	assert.equal(log.mock.callCount(), 1);
});

test("a loan that fails is not hidden", async () => {
	const loans = { add: async () => { throw new Error("no such book"); } };
	await assert.rejects(lend({ loans, stats: { count: async () => {} } }, "b1", "m1"), /no such book/);
});
