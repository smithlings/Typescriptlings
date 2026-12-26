import assert from "node:assert/strict";
import { test } from "node:test";
import { hold } from "./code.ts";

test("two members get the same book", async () => {
	const rows: string[] = [];
	const holds = {
		find: async () => rows[0],
		add: async (_book: string, member: string) => void rows.push(member),
	};
	const answers = await Promise.all([hold(holds, "b1", "ada"), hold(holds, "b1", "ben")]);
	assert.deepEqual(answers, [true, true]);
	assert.deepEqual(rows, ["ada", "ben"]);
	assert.equal(await hold(holds, "b1", "cleo"), false);
});
