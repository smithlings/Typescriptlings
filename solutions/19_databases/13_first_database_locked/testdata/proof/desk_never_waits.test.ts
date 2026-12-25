// Cause 3: a desk that has read before it writes does not wait, it gets number 5 at once. With BEGIN IMMEDIATE it waits.
import assert from "node:assert/strict";
import { fork } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
const write = "INSERT INTO appointments VALUES ('x')";
if (process.argv[2] === "report") {
	const db = new DatabaseSync(process.argv[3]!, { timeout: 5000 });
	db.exec(`BEGIN IMMEDIATE; ${write}`);
	process.send!("writing");
	setTimeout(() => { db.exec("COMMIT"); db.close(); process.disconnect!(); }, 400);
} else {
	for (const begin of ["BEGIN", "BEGIN IMMEDIATE"]) {
		test(`${begin}: the report holds the write lock for 400 ms`, async () => {
			const dir = mkdtempSync(join(tmpdir(), "vet-"));
			const file = join(dir, "vet.db");
			const desk = new DatabaseSync(file, { timeout: 5000 });
			desk.exec("PRAGMA journal_mode = WAL; CREATE TABLE appointments (day TEXT)");
			const p = fork(import.meta.filename, ["report", file]);
			await new Promise((r) => p.once("message", r));
			const start = performance.now();
			let code: unknown = "saved";
			try {
				desk.exec(begin);
				desk.prepare("SELECT count(*) FROM appointments").get();
				desk.exec(`${write}; COMMIT`);
			} catch (e) { code = (e as { errcode: number }).errcode; }
			const ms = performance.now() - start;
			await new Promise((r) => p.once("exit", r));
			desk.close();
			rmSync(dir, { recursive: true });
			assert.deepEqual([code, ms > 200], begin === "BEGIN" ? [5, false] : ["saved", true]);
		});
	}
}
