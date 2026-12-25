import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { type TestContext, test } from "node:test";

function two(t: TestContext, timeout: number) {
	const folder = mkdtempSync(join(tmpdir(), "vet-"));
	const open = () => new DatabaseSync(join(folder, "vet.db"), { timeout });
	const [desk, other] = [open(), open()];
	desk.exec("PRAGMA journal_mode = WAL; CREATE TABLE appointments (day TEXT)");
	t.after(() => {
		desk.close();
		other.close();
		rmSync(folder, { recursive: true, force: true });
	});
	return { desk, other };
}

const read = "SELECT count(*) FROM appointments";
const write = "INSERT INTO appointments VALUES ('2026-01-07')";

function failure(run: () => unknown): { errcode: unknown; message: string; ms: number } {
	const start = performance.now();
	try {
		run();
	} catch (error) {
		const { errcode, message } = error as Error & { errcode?: unknown };
		return { errcode, message, ms: performance.now() - start };
	}
	throw new Error("this was expected to fail");
}

test("read, somebody else writes, write: 517 at once, although there is a waiting time", (t) => {
	const { desk, other } = two(t, 2_000);
	desk.exec("BEGIN");
	desk.prepare(read).get();
	other.exec(write);
	const { errcode, message, ms } = failure(() => desk.exec(write));
	assert.deepEqual([errcode, message], [517, "database is locked"]);
	assert.ok(ms < 1_000, `${ms}`);
});

test("a lock that is held: 5, after the waiting time or at once without one", (t) => {
	for (const timeout of [0, 300]) {
		const { desk, other } = two(t, timeout);
		other.exec("BEGIN IMMEDIATE");
		const { errcode, ms } = failure(() => desk.exec(write));
		assert.equal(errcode, 5);
		assert.ok(timeout === 0 ? ms < 200 : ms >= 250, `${timeout}: ${ms}`);
	}
});

test("5 at once in spite of a waiting time: read, and write while another one is writing", (t) => {
	const { desk, other } = two(t, 2_000);
	desk.exec("BEGIN");
	desk.prepare(read).get();
	other.exec(`BEGIN IMMEDIATE; ${write}`);
	const { errcode, ms } = failure(() => desk.exec(write));
	assert.equal(errcode, 5);
	assert.ok(ms < 1_000, `${ms}`);
});

test("BEGIN IMMEDIATE: the other one has to wait, and the desk can save", (t) => {
	const { desk, other } = two(t, 100);
	desk.exec("BEGIN IMMEDIATE");
	desk.prepare(read).get();
	assert.equal(failure(() => other.exec(write)).errcode, 5);
	desk.exec(`${write}; COMMIT`);
	other.exec(write);
});
