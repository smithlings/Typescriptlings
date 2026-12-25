import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";
import { textOf } from "./code.ts";

test("the event loop goes on while the program computes", async () => {
	let rounds = 0;
	const timer = setInterval(() => rounds++, 10);
	const text = await textOf(process.execPath, join(import.meta.dirname, "busy.mjs"));
	clearInterval(timer);
	assert.equal(text, "Dear Sir\nor Madam");
	assert.ok(rounds >= 5);
});

test("more than 1 MB of output is an error", async () => {
	await assert.rejects(textOf(process.execPath, join(import.meta.dirname, "long.mjs")), { code: "ERR_CHILD_PROCESS_STDIO_MAXBUFFER" });
});
