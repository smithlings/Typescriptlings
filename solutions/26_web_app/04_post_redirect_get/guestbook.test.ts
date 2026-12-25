import assert from "node:assert/strict";
import { test } from "node:test";
import { createApp } from "./guestbook.ts";

async function sign(app: ReturnType<typeof createApp>, message: string): Promise<Response> {
	return app.request("/guestbook", { method: "POST", body: new URLSearchParams({ message }) });
}

async function search(app: ReturnType<typeof createApp>, word: string): Promise<Response> {
	return app.request("/guestbook/search", { method: "POST", body: new URLSearchParams({ word }) });
}

/** The page that the visitor sees after the search. The browser follows a redirect and sends the cookies along. */
async function found(app: ReturnType<typeof createApp>, answer: Response): Promise<string> {
	const location = answer.headers.get("location");
	if (location === null) return answer.text();
	const cookies = answer.headers.getSetCookie().map((cookie) => cookie.split(";")[0]);
	return (await app.request(location, { headers: { cookie: cookies.join("; ") } })).text();
}

test("signing the guestbook sends the browser to the list with a GET", async () => {
	const res = await sign(createApp(), "Lovely site");
	const why = res.status === 200 ? "reloading that page would send the form again" : "303 is the answer that always means GET";
	assert.equal(res.status, 303, `POST answered ${res.status}; ${why}`);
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

test("a search shows the entries with the word, and saves nothing", async () => {
	const app = createApp();
	await sign(app, "Lovely site");
	await sign(app, "See you in May");
	const page = await found(app, await search(app, "May"));
	assert.ok(page.includes("<li>See you in May</li>"), `want the entry with "May", got:\n${page}`);
	assert.ok(!page.includes("Lovely site"), `"Lovely site" has no "May" in it, got:\n${page}`);
	const list = await (await app.request("/guestbook")).text();
	assert.equal(list.split("<li>").length - 1, 2, "the search has changed the guestbook");
});

test("the word of a search is not in the address", async () => {
	const address = (await search(createApp(), "May")).headers.get("location") ?? "";
	assert.ok(!address.includes("May"), `the browser keeps ${address} in its history`);
});

test("two visitors search at the same time", async () => {
	const app = createApp();
	await sign(app, "Lovely site");
	await sign(app, "See you in May");
	const [first, second] = [await search(app, "Lovely"), await search(app, "May")];
	assert.ok(!(await found(app, first)).includes("in May"), "the first visitor has searched for Lovely");
	assert.ok(!(await found(app, second)).includes("Lovely"), "the second visitor has searched for May");
});

test("an empty message is answered with the form and 422, not a redirect", async () => {
	const res = await sign(createApp(), "   ");
	assert.equal(res.status, 422);
	assert.ok((await res.text()).includes("Write a message first."));
});
