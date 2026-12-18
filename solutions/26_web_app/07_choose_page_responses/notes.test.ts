import assert from "node:assert/strict";
import { test } from "node:test";
import { createApp } from "./notes.ts";

async function get(path: string): Promise<string> {
	const res = await createApp("buy milk", "call Ada").request(path);
	return `${res.status} ${await res.text()}`;
}

test("the list shows every note", async () => {
	assert.equal(await get("/notes"), "200 <ul><li>buy milk</li><li>call Ada</li></ul>");
});

test("a note that exists is shown", async () => {
	assert.equal(await get("/notes/2"), "200 <h1>Note</h1><p>call Ada</p>");
});

test("a note that does not exist is a 404 with the not-found page", async () => {
	assert.equal(
		await get("/notes/7"),
		"404 <h1>Not found</h1><p>There is no note 7.</p>",
		"the page says not found; the status must say it too, or crawlers and scripts see a note",
	);
	assert.equal((await get("/notes/abc")).slice(0, 3), "404");
});
