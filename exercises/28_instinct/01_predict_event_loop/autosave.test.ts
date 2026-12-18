import assert from "node:assert/strict";
import { test } from "node:test";
import { submitDraft } from "./autosave.ts";

test("submitDraft resolves only after the draft is saved", async () => {
	const log: string[] = [];
	await submitDraft(log);
	assert.deepEqual(
		log,
		["queued", "saved", "confirmed"],
		`log was ${JSON.stringify(log)}. A setTimeout(..., 0) callback is a task: it runs only after the current code and every queued microtask have finished. The rest of an async function after "await Promise.resolve()" is a microtask, so it ran first and saw the draft unsaved.`,
	);
});
