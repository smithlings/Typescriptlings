import assert from "node:assert/strict";
import { test } from "node:test";
import { runJob } from "./jobs.ts";

test("sync and async results both arrive as promises", async () => {
	assert.equal(await runJob(() => 1), 1);
	assert.equal(await runJob(async () => 2), 2);
});

test("a handler that throws synchronously gives a rejected promise, not an exception", async () => {
	let job: Promise<unknown> | undefined;
	assert.doesNotThrow(() => {
		job = runJob(() => {
			throw new Error("bad payload");
		});
	}, "the throw escaped runJob instead of rejecting its promise");
	await assert.rejects(job!, /bad payload/);
});
