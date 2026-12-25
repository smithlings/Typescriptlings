import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type TestContext, test } from "node:test";
import { parkingApp } from "../after/app.ts";
import { Store } from "../after/store.ts";
import { parkingApp as oldApp } from "../before/app.ts";
import { Store as OldStore } from "../before/store.ts";

const staff = { headers: { authorization: "Bearer desk-key" } };

async function garage(t: TestContext) {
	const folder = await mkdtemp(join(tmpdir(), "parking-"));
	t.after(() => rm(folder, { recursive: true, force: true }));
	const spaces = [
		{ id: "A1", level: 0, taken: false },
		{ id: "C7", level: 2, taken: false },
	];
	await writeFile(join(folder, "spaces.json"), JSON.stringify(spaces));
	await writeFile(join(folder, "bookings.json"), JSON.stringify([{ id: "b1", space: "A2", plate: "W 3310 K" }]));
	return { folder, app: parkingApp(new Store(folder), "desk-key") };
}

test("anybody can delete a booking without a key", async (t) => {
	const { app, folder } = await garage(t);
	assert.equal((await app.request("/bookings/b1", { method: "DELETE" })).status, 204);
	assert.equal(await readFile(join(folder, "bookings.json"), "utf8"), "[]");
	assert.equal((await app.request("/bookings/b1")).status, 401, "reading one still needs the key");
});

test("'all levels' shows the ground floor only", async (t) => {
	const { app } = await garage(t);
	const ids = async (address: string) => ((await (await app.request(address)).json()) as { id: string }[]).map((space) => space.id);
	assert.deepEqual(await ids("/spaces"), ["A1", "C7"]);
	assert.deepEqual(await ids("/spaces?level="), ["A1"]);
	assert.deepEqual(await ids("/spaces?level=0"), ["A1"]);
});

test("a missing file tells every visitor where it should be, and the old app did not", async (t) => {
	t.mock.method(console, "error", () => {});
	const { folder } = await garage(t);
	await rm(join(folder, "spaces.json"));
	const body = await (await parkingApp(new Store(folder), "k").request("/spaces")).text();
	assert.ok(body.includes(JSON.stringify(folder).slice(1, -1)), body);
	const old = await (await oldApp(new OldStore(folder), "k").request("/spaces")).text();
	assert.equal(old, '{"error":"something went wrong, please call the desk"}');
});

test("a page from elsewhere may read the free spaces and nothing else", async (t) => {
	const { app } = await garage(t);
	const origin = async (address: string) => (await app.request(address, staff)).headers.get("access-control-allow-origin");
	assert.deepEqual([await origin("/spaces"), await origin("/bookings/b1")], ["*", null]);
});

test("a wrong key stays a 401", async (t) => {
	const { app } = await garage(t);
	const wrong = { headers: { authorization: "Bearer guess" } };
	assert.equal((await app.request("/bookings/b1", wrong)).status, 401);
	assert.deepEqual(await (await app.request("/bookings/b9", staff)).json(), { error: "no such booking" });
});

test("two cancellations at once: both answer 204, and one booking is still there", async (t) => {
	const { app, folder } = await garage(t);
	const two = ["b1", "b2"].map((id) => ({ id, space: "A2", plate: "W 1" }));
	await writeFile(join(folder, "bookings.json"), JSON.stringify(two));
	// Both requests read the file before one of them writes it, whichever is faster.
	const met = Promise.withResolvers<void>();
	let readers = 0;
	const read = Store.prototype.bookings;
	t.mock.method(Store.prototype, "bookings", async function (this: Store) {
		const all = await read.call(this);
		if (++readers === 2) met.resolve();
		await met.promise;
		return all;
	});
	const answers = await Promise.all(["b1", "b2"].map((id) => app.request(`/bookings/${id}`, { ...staff, method: "DELETE" })));
	assert.deepEqual(answers.map((res) => res.status), [204, 204]);
	assert.equal(JSON.parse(await readFile(join(folder, "bookings.json"), "utf8")).length, 1);
});
