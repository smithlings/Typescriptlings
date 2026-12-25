import assert from "node:assert/strict";
import { test } from "node:test";
import { publish } from "./code.ts";

const show = new Blob(["la la la"]);

test("a cancel after the upload still lists the show", async () => {
	const editor = new AbortController();
	const listed: string[] = [];
	const archive = {
		upload: async () => {
			editor.abort();
			return "s1";
		},
		list: async (id: string) => {
			listed.push(id);
		},
	};
	assert.equal(await publish(archive, show, editor.signal), "s1");
	assert.deepEqual(listed, ["s1"]);
});

test("a cancel during the upload lists nothing", async () => {
	const listed: string[] = [];
	const archive = {
		upload: async (_: Blob, signal: AbortSignal): Promise<string> => {
			signal.throwIfAborted();
			return "s1";
		},
		list: async (id: string) => {
			listed.push(id);
		},
	};
	await assert.rejects(publish(archive, show, AbortSignal.abort()), { name: "AbortError" });
	assert.deepEqual(listed, []);
});
