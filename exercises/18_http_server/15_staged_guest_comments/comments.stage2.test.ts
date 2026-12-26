import assert from "node:assert/strict";
import { test } from "node:test";
import { hutApp } from "./comments.ts";

// Stage 2: somebody has written nonsense, and the staff want to hide it. The staff know a
// key, `hutApp({ staffKey })`, and send it in the header `x-staff-key`.
//
//	PUT    /comments/7/hidden   hides comment 7
//	DELETE /comments/7/hidden   shows it again
//
// Both answer 204, also when nothing has changed, 401 without the right key, whatever the id is,
// and 404 for a comment that has never been there. An app without a `staffKey`, or with an empty
// one, has no staff. For now nobody sees a hidden comment, not even the staff: it is as if it were
// not there, and no answer tells a guest that there is one.
type App = ReturnType<typeof hutApp>;
// The cast lets this file compile before your function takes the option.
const hut = (staffKey?: string): App => (hutApp as (options?: { staffKey?: string }) => App)(staffKey === undefined ? {} : { staffKey });
const staff = { "x-staff-key": "gentian" };

async function withComments(count: number, key: string | undefined = "gentian"): Promise<App> {
	const app = hut(key);
	for (let i = 1; i <= count; i++) {
		const body = JSON.stringify({ name: "Ada", text: `day ${i}` });
		await app.request("/comments", { method: "POST", headers: { "content-type": "application/json" }, body });
	}
	return app;
}
const change = async (app: App, method: string, id: number, headers: Record<string, string> = staff) =>
	(await app.request(`/comments/${id}/hidden`, { method, headers })).status;
async function read(app: App, path: string) {
	const { total, comments } = (await (await app.request(path)).json()) as { total: number; comments: { id: number }[] };
	return { total, ids: comments.map(({ id }) => id) };
}

test("stage 2: a hidden comment is gone from the list and from the number", async () => {
	const app = await withComments(3);
	assert.equal(await change(app, "PUT", 2), 204);
	assert.deepEqual(await read(app, "/comments"), { total: 2, ids: [3, 1] });
	assert.equal(await change(app, "PUT", 2), 204, "for the second time");
	assert.equal(await change(app, "DELETE", 2), 204);
	assert.deepEqual(await read(app, "/comments"), { total: 3, ids: [3, 2, 1] });
	assert.equal(await change(app, "DELETE", 2), 204, "it was not hidden");
});

test("stage 2: the link to a hidden comment leads nowhere", async () => {
	const app = await withComments(2);
	await change(app, "PUT", 1);
	assert.equal((await app.request("/comments/1")).status, 404);
	assert.equal((await app.request("/comments/2")).status, 200);
	const answer = async (id: number) => {
		const res = await app.request(`/comments/${id}`);
		return JSON.stringify([...res.headers, await res.text()]);
	};
	assert.equal(
		(await answer(1)).replaceAll("1", "3"),
		(await answer(3)).replaceAll("1", "3"),
		"a guest can tell a hidden comment from one that was never there",
	);
	await change(app, "DELETE", 1);
	assert.equal((await app.request("/comments/1")).status, 200);
});

test("stage 2: pages stay full", async () => {
	const app = await withComments(23);
	for (const id of [22, 15, 5]) await change(app, "PUT", id);
	assert.deepEqual(await read(app, "/comments"), { total: 20, ids: [23, 21, 20, 19, 18, 17, 16, 14, 13, 12] });
	assert.deepEqual(await read(app, "/comments?page=2"), { total: 20, ids: [11, 10, 9, 8, 7, 6, 4, 3, 2, 1] });
	assert.deepEqual(await read(app, "/comments?page=3"), { total: 20, ids: [] });
});

test("stage 2: a new comment gets a new id, also when one is hidden", async () => {
	const app = await withComments(2);
	await change(app, "PUT", 2);
	const body = JSON.stringify({ name: "Ben", text: "Nice view" });
	const res = await app.request("/comments", { method: "POST", headers: { "content-type": "application/json" }, body });
	assert.equal(((await res.json()) as { id: number }).id, 3);
});

test("stage 2: only the staff can hide a comment", async () => {
	const app = await withComments(1);
	for (const headers of [{}, { "x-staff-key": "" }, { "x-staff-key": "edelweiss" }] as Record<string, string>[]) {
		assert.equal(await change(app, "PUT", 1, headers), 401);
		assert.equal(await change(app, "DELETE", 1, headers), 401);
		for (const method of ["PUT", "DELETE"]) {
			assert.equal(await change(app, method, 9, headers), 401, "a stranger learns which comments there are");
		}
	}
	assert.equal(await change(app, "PUT", 9), 404);
	assert.deepEqual(await read(app, "/comments"), { total: 1, ids: [1] });
});

test("stage 2: an app without a key has no staff", async () => {
	for (const app of [hut(), hut("")]) {
		const body = JSON.stringify({ name: "Ada", text: "Good soup" });
		await app.request("/comments", { method: "POST", headers: { "content-type": "application/json" }, body });
		for (const headers of [{}, { "x-staff-key": "" }, { "x-staff-key": "undefined" }] as Record<string, string>[]) {
			assert.equal(await change(app, "PUT", 1, headers), 401);
		}
		assert.deepEqual(await read(app, "/comments"), { total: 1, ids: [1] });
	}
});
