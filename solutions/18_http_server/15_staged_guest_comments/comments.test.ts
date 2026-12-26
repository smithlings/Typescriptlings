import assert from "node:assert/strict";
import { test } from "node:test";
import { hutApp } from "./comments.ts";

// Stage 1: guests write comments, read them page by page, and open a single one.

type App = ReturnType<typeof hutApp>;

const post = (app: App, body: unknown) =>
	app.request("/comments", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

async function withComments(count: number): Promise<App> {
	const app = hutApp();
	for (let i = 1; i <= count; i++) await post(app, { name: "Ada", text: `day ${i}` });
	return app;
}

async function read(app: App, path: string) {
	const res = await app.request(path);
	assert.equal(res.status, 200, path);
	const { total, comments } = (await res.json()) as { total: number; comments: { id: number }[] };
	return { total, ids: comments.map(({ id }) => id) };
}

test("stage 1: a comment is saved and can be read", async () => {
	const app = hutApp();
	const res = await post(app, { name: "Ada", text: " Good soup " });
	assert.equal(res.status, 201);
	const soup = { id: 1, name: "Ada", text: " Good soup " };
	assert.deepEqual(await res.json(), soup);
	assert.deepEqual(await (await app.request("/comments")).json(), { total: 1, comments: [soup] });
	assert.deepEqual(await (await app.request("/comments/1")).json(), soup);
	assert.equal((await app.request("/comments/2")).status, 404);
	assert.equal((await app.request("/comments/soup")).status, 404);
});

test("stage 1: ten on a page, the newest first", async () => {
	const app = await withComments(23);
	assert.deepEqual(await read(app, "/comments"), { total: 23, ids: [23, 22, 21, 20, 19, 18, 17, 16, 15, 14] });
	assert.deepEqual(await read(app, "/comments?page=2"), { total: 23, ids: [13, 12, 11, 10, 9, 8, 7, 6, 5, 4] });
	assert.deepEqual(await read(app, "/comments?page=3"), { total: 23, ids: [3, 2, 1] });
	assert.deepEqual(await read(app, "/comments?page=4"), { total: 23, ids: [] });
	assert.deepEqual(await read(hutApp(), "/comments"), { total: 0, ids: [] });
});

test("stage 1: every text is saved as it was sent", async () => {
	const app = hutApp();
	for (const text of ["<b>Soup</b> & 'bread'", "long ".repeat(4000), "Zwei\r\nZeilen", "Cafe\u0301 👨‍👩‍👧"]) {
		const { id } = (await (await post(app, { name: text, text })).json()) as { id: number };
		assert.deepEqual(await (await app.request(`/comments/${id}`)).json(), { id, name: text, text });
	}
});

test("stage 1: two comments at the same moment get two ids", async () => {
	const app = hutApp();
	const both = await Promise.all(["Ada", "Ben"].map(async (name) => (await post(app, { name, text: "soup" })).json()));
	assert.deepEqual((both as { id: number }[]).map(({ id }) => id).toSorted(), [1, 2]);
});

test("stage 1: what cannot be is a 400 and changes nothing", async () => {
	const app = await withComments(1);
	for (const body of [
		null,
		[],
		"soup",
		{},
		{ name: "Ada" },
		{ name: "Ada", text: "  " },
		{ name: "  ", text: "soup" },
		{ name: 7, text: "soup" },
	]) {
		assert.equal((await post(app, body)).status, 400, JSON.stringify(body));
	}
	const broken = { method: "POST", headers: { "content-type": "application/json" }, body: '{"name":' };
	assert.equal((await app.request("/comments", broken)).status, 400);
	for (const page of ["0", "-1", "1.5", "two", ""]) {
		assert.equal((await app.request(`/comments?page=${page}`)).status, 400, `page=${page}`);
	}
	assert.deepEqual(await read(app, "/comments"), { total: 1, ids: [1] });
});
