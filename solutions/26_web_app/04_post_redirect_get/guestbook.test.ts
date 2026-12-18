import assert from "node:assert/strict";
import { test } from "node:test";
import { createApp } from "./guestbook.ts";

async function sign(app: ReturnType<typeof createApp>, message: string): Promise<Response> {
	return app.request("/guestbook", { method: "POST", body: new URLSearchParams({ message }) });
}

test("signing the guestbook sends the browser to the list with a GET", async () => {
	const res = await sign(createApp(), "Lovely site");
	assert.equal(res.status, 303, `POST answered ${res.status}; reloading that page would send the form again`);
	assert.equal(res.headers.get("location"), "/guestbook");
});

test("the list shows every entry once", async () => {
	const app = createApp();
	await sign(app, "Lovely site");
	await sign(app, "See you in May");
	const page = await (await app.request("/guestbook")).text();
	assert.ok(page.includes("<li>Lovely site</li><li>See you in May</li>"), `want both entries in order, got:\n${page}`);
});

test("loading the list twice adds nothing", async () => {
	const app = createApp();
	await sign(app, "Lovely site");
	await app.request("/guestbook");
	const page = await (await app.request("/guestbook")).text();
	assert.equal(page.split("<li>").length - 1, 1, `want one entry after two GETs, got:\n${page}`);
});

test("an empty message is answered with the form and 422, not a redirect", async () => {
	const res = await sign(createApp(), "   ");
	assert.equal(res.status, 422);
	assert.ok((await res.text()).includes("Write a message first."));
});
