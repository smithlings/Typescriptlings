import assert from "node:assert/strict";
import { test } from "node:test";
import { hutApp } from "./comments.ts";

// Stage 3: two wishes. The staff lose track of what they have hidden. With the key, they now see
// every comment, in the list, in `total` and alone, and each has a field `hidden`, true or false.
//
// And when a comment is gone, its writer writes it again, three times. So whoever wrote it still
// sees it, everywhere, exactly as before, and is not told that others do not. From now on the browser of a
// guest sends a long random text in the header `x-guest` with every request. It works like a password, so
// it is in no answer. Some browsers send none, and nobody can tell whose those comments are.
type App = ReturnType<typeof hutApp>;
// The cast lets this file compile before your function takes the option.
const hut = (staffKey?: string): App => (hutApp as (options?: { staffKey?: string }) => App)(staffKey === undefined ? {} : { staffKey });
const staff = { "x-staff-key": "gentian" };

const write = async (app: App, name: string, guest?: string) => {
	const headers = { "content-type": "application/json", ...(guest === undefined ? {} : { "x-guest": guest }) };
	const res = await app.request("/comments", { method: "POST", headers, body: JSON.stringify({ name, text: "Good soup" }) });
	return res.json();
};
const get = async (app: App, path: string, headers: Record<string, string> = {}) => {
	const res = await app.request(path, { headers });
	return { status: res.status, body: await res.json() };
};
const hide = (app: App, id: number, method = "PUT") => app.request(`/comments/${id}/hidden`, { method, headers: staff });
const soup = (id: number, name: string) => ({ id, name, text: "Good soup" });

/** Ada wrote 1, Ben 2, and somebody without x-guest 3 and 4. The comments 1 and 3 are hidden. */
async function evening(): Promise<App> {
	const app = hut("gentian");
	await write(app, "Ada", "ada-51c0");
	await write(app, "Ben", "ben-77f2");
	await write(app, "Cleo");
	await write(app, "Dan");
	for (const id of [1, 3]) assert.equal((await hide(app, id)).status, 204);
	return app;
}

test("stage 3: the staff see everything, and what is hidden", async () => {
	const app = await evening();
	const mark = (id: number, name: string, hidden: boolean) => ({ ...soup(id, name), hidden });
	assert.deepEqual((await get(app, "/comments", staff)).body, {
		total: 4,
		comments: [mark(4, "Dan", false), mark(3, "Cleo", true), mark(2, "Ben", false), mark(1, "Ada", true)],
	});
	assert.deepEqual((await get(app, "/comments/3", staff)).body, mark(3, "Cleo", true));
	assert.deepEqual((await get(app, "/comments/2", staff)).body, mark(2, "Ben", false));
	await hide(app, 3, "DELETE");
	assert.deepEqual((await get(app, "/comments/3", staff)).body, mark(3, "Cleo", false));
});

test("stage 3: guests see what is not hidden, and no mark", async () => {
	const app = await evening();
	const others = [{}, { "x-guest": "ben-77f2" }, { "x-staff-key": "edelweiss" }] as Record<string, string>[];
	for (const headers of others) {
		const { body } = await get(app, "/comments", headers);
		assert.deepEqual(body, { total: 2, comments: [soup(4, "Dan"), soup(2, "Ben")] });
		assert.equal((await get(app, "/comments/1", headers)).status, 404);
	}
});

test("stage 3: the writer still sees the comment, and nothing tells that it is hidden", async () => {
	const app = await evening();
	const ada = { "x-guest": "ada-51c0" };
	assert.deepEqual((await get(app, "/comments", ada)).body, { total: 3, comments: [soup(4, "Dan"), soup(2, "Ben"), soup(1, "Ada")] });
	assert.deepEqual(await get(app, "/comments/1", ada), { status: 200, body: soup(1, "Ada") });
});

test("stage 3: a comment without x-guest belongs to nobody", async () => {
	const app = await evening();
	for (const headers of [{}, { "x-guest": "" }, { "x-guest": "undefined" }] as Record<string, string>[]) {
		assert.equal((await get(app, "/comments/3", headers)).status, 404, JSON.stringify(headers));
	}
	await write(app, "Eve", "");
	await hide(app, 5);
	assert.equal((await get(app, "/comments/5", { "x-guest": "" })).status, 404, "an empty x-guest is none");
});

test("stage 3: x-guest is in no answer", async () => {
	const app = hut("gentian");
	assert.deepEqual(await write(app, "Ada", "ada-51c0"), soup(1, "Ada"));
	for (const headers of [{}, staff, { "x-guest": "ada-51c0" }] as Record<string, string>[]) {
		for (const path of ["/comments", "/comments/1"]) {
			assert.ok(!JSON.stringify(await get(app, path, headers)).includes("ada-51c0"), path);
		}
	}
});

test("stage 3: each visitor has pages of ten", async () => {
	const app = hut("gentian");
	for (let i = 1; i <= 12; i++) await write(app, "Ada", i === 6 ? "ada-51c0" : undefined);
	for (const id of [6, 11]) await hide(app, id);
	const ids = async (page: number, headers: Record<string, string>) => {
		const { body } = await get(app, `/comments?page=${page}`, headers);
		const { total, comments } = body as { total: number; comments: { id: number }[] };
		return [total, ...comments.map(({ id }) => id)];
	};
	assert.deepEqual(await ids(1, {}), [10, 12, 10, 9, 8, 7, 5, 4, 3, 2, 1]);
	assert.deepEqual(await ids(1, { "x-guest": "ada-51c0" }), [11, 12, 10, 9, 8, 7, 6, 5, 4, 3, 2]);
	assert.deepEqual(await ids(2, { "x-guest": "ada-51c0" }), [11, 1]);
	assert.deepEqual(await ids(2, staff), [12, 2, 1]);
});
