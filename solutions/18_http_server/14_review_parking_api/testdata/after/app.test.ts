import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type TestContext, test } from "node:test";
import { parkingApp } from "./app.ts";
import { Store } from "./store.ts";

const staff = { headers: { authorization: "Bearer desk-key" } };

async function garage(t: TestContext) {
	const folder = await mkdtemp(join(tmpdir(), "parking-"));
	t.after(() => rm(folder, { recursive: true, force: true }));
	const spaces = [
		{ id: "A1", level: 0, taken: false },
		{ id: "A2", level: 0, taken: true },
		{ id: "C7", level: 2, taken: false },
	];
	await writeFile(join(folder, "spaces.json"), JSON.stringify(spaces));
	await writeFile(join(folder, "bookings.json"), JSON.stringify([{ id: "b1", space: "A2", plate: "W 3310 K" }]));
	return parkingApp(new Store(folder), "desk-key");
}

test("the free spaces", async (t) => {
	const res = await (await garage(t)).request("/spaces");
	assert.deepEqual(((await res.json()) as { id: string }[]).map((space) => space.id), ["A1", "C7"]);
});

test("a booking is only for the staff", async (t) => {
	const app = await garage(t);
	assert.equal((await app.request("/bookings/b1")).status, 401);
	assert.equal((await app.request("/bookings/b1", staff)).status, 200);
});

test("the free spaces of one level", async (t) => {
	const app = await garage(t);
	const res = await app.request("/spaces?level=2");
	assert.deepEqual(((await res.json()) as { id: string }[]).map((space) => space.id), ["C7"]);
	assert.equal((await app.request("/spaces?level=roof")).status, 400);
});

test("the desk cancels a booking", async (t) => {
	const app = await garage(t);
	assert.equal((await app.request("/bookings/b1", { ...staff, method: "DELETE" })).status, 204);
	assert.equal((await app.request("/bookings/b1", staff)).status, 404);
	assert.equal((await app.request("/bookings/b1", { ...staff, method: "DELETE" })).status, 204);
});
