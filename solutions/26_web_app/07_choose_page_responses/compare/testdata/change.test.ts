import assert from "node:assert/strict";
import { test } from "node:test";
import { createApp } from "./notes.ts";

function post(app: ReturnType<typeof createApp>, text: string): Promise<Response> {
	return Promise.resolve(app.request("/notes", { method: "POST", body: new URLSearchParams({ text }) }));
}

test("a good note is added and the browser is sent to it with a flash cookie", async () => {
	const app = createApp("buy milk");
	const res = await post(app, "call Ada");
	assert.equal(res.status, 303);
	assert.equal(res.headers.get("location"), "/notes/2");
	const cookie = res.headers.getSetCookie().find((h) => h.startsWith("flash=added")) ?? "";
	assert.ok(cookie.includes("HttpOnly") && cookie.includes("Path=/"), `got Set-Cookie: ${cookie}`);
	assert.equal(await (await app.request("/notes/2")).text(), "<h1>Note</h1><p>call Ada</p>");
});

test("an empty note shows the list again with 422 and an error", async () => {
	const res = await post(createApp("buy milk"), "   ");
	assert.equal(res.status, 422);
	assert.equal(await res.text(), '<ul><li>buy milk</li></ul><p class="error">write something first</p>');
});

test("the old pages still answer as before", async () => {
	const app = createApp("buy milk");
	assert.equal((await app.request("/notes/1")).status, 200);
	assert.equal((await app.request("/notes/9")).status, 404);
});
