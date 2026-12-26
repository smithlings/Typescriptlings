import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { after, test } from "node:test";
import { migrate, type Step } from "./migrate.ts";

// Stage 2: step 3 of the last release had a mistake in its second statement. At forty schools
// the first statement had run, and the next release, with step 3 repaired, did not start either:
// "table courses already exists". So:
// - A step that fails leaves nothing behind. `migrate` throws, and the database's own error is
//   what it throws or the `cause` of it. The steps before stay done, the ones after do not run.
// - The next start goes on from there, with the repaired step.
// - The power can fail after any statement that `migrate` sends. Then the next start does what is left.
// SQLite can take back a CREATE TABLE or an ALTER TABLE in a transaction, and so can PostgreSQL.
// MySQL cannot: it commits at each of them. There, a step should have only one such statement.

const PLANNED: Step[] = [
	{ id: 1, sql: "CREATE TABLE boats (name TEXT NOT NULL)" },
	{ id: 2, sql: "INSERT INTO boats VALUES ('Tern')" },
	{ id: 3, sql: "CREATE TABLE courses (title TEXT NOT NULL); INSERT INTO courses VALUES ('Knots')" },
	{ id: 4, sql: "ALTER TABLE boats ADD COLUMN sails INTEGER; UPDATE boats SET sails = 2; INSERT INTO boats VALUES ('Plover', 3)" },
];
const MISTAKE: Step[] = PLANNED.with(2, {
	id: 3,
	sql: "CREATE TABLE courses (title TEXT NOT NULL); ALTER TABLE boats ADD COLUMN colour TEXT; INSERT INTO curses VALUES ('Knots')",
});
const UP_TO_DATE = { boats: ["Tern 2", "Plover 3"], courses: ["Knots"] };

// It goes when all tests are over. Windows does not delete a file while a database has it open.
const root = mkdtempSync(join(tmpdir(), "sailing-"));
after(() => rmSync(root, { recursive: true, force: true }));
const newFolder = (): string => mkdtempSync(join(root, "school-"));

const rows = (db: DatabaseSync, table: string): string[] =>
	db
		.prepare(`SELECT * FROM ${table}`)
		.all()
		.map((row) => Object.values(row).join(" "));

/** The rows of the school's own tables. A table that does not exist is left out. */
function contents(db: DatabaseSync): Record<string, string[]> {
	const there = db.prepare("SELECT name FROM sqlite_schema WHERE name IN ('boats', 'courses') ORDER BY name").all();
	return Object.fromEntries(there.map(({ name }) => [String(name), rows(db, String(name))]));
}

/** The messages of an error and of its causes. */
function messages(err: unknown): string {
	return err instanceof Error ? `${err.message}\n${messages(err.cause)}` : "";
}

test("stage 2: a step that fails leaves nothing behind", (t) => {
	const file = join(newFolder(), "school.db");
	const db = new DatabaseSync(file);
	t.after(() => db.close());
	assert.throws(
		() => migrate(db, MISTAKE),
		(err) => {
			assert.match(messages(err), /no such table: curses/, "step 3 failed, and this is what the program heard of it");
			return true;
		},
		"step 3 failed, and nobody was told",
	);
	assert.equal(db.isTransaction, false, "a transaction was left open, and it would keep every other process out");
	const other = new DatabaseSync(file);
	t.after(() => other.close());
	assert.deepEqual(
		contents(other),
		{ boats: ["Tern"] },
		"step 3 failed: steps 1 and 2 stay, step 3 leaves no trace, and step 4 does not run",
	);
});

test("stage 2: the next start goes on with the repaired step", (t) => {
	const db = new DatabaseSync(join(newFolder(), "school.db"));
	t.after(() => db.close());
	for (const start of ["first", "second"]) assert.throws(() => migrate(db, MISTAKE), `the ${start} start, with the mistake in step 3`);
	assert.deepEqual(contents(db), { boats: ["Tern"] }, "two starts with the mistake in step 3");
	assert.doesNotThrow(() => migrate(db, PLANNED), "the start after step 3 was repaired");
	assert.deepEqual(contents(db), UP_TO_DATE);
	assert.doesNotThrow(() => migrate(db, PLANNED), "one more start");
	assert.deepEqual(contents(db), UP_TO_DATE, "after one more start");
});

/** A statement on one line, cut off after 60 letters. */
const short = (sql: string): string => `"${sql.replace(/\s+/g, " ").trim().slice(0, 60)}"`;

/** A connection that is gone after its statement number n, as when the power fails. */
function powerFails(file: string, n: number) {
	const real = new DatabaseSync(file);
	real.exec("PRAGMA synchronous = OFF"); // faster, and only the program stops here, not the computer
	const state = { failed: false, last: "" };
	let left = n;
	let tries = 0;
	// Code that tries again until it works would never end, so after some tries nothing fails any more.
	const off = (): undefined => {
		if (++tries <= 100) throw new Error("the power has failed");
	};
	const counted = new Set<unknown>(["get", "all", "run", "exec"]);
	const watch = <T extends object>(target: T, prepared?: string): T =>
		new Proxy(target, {
			get(object, key) {
				if (state.failed) return key === "isTransaction" ? tries > 100 : off;
				const value: unknown = Reflect.get(object, key, object);
				if (typeof value !== "function") return value;
				if (key === "prepare") return (sql: string) => watch(value.call(object, sql), sql);
				if (!counted.has(key)) return value.bind(object);
				return (...args: unknown[]) => {
					if (state.failed) return off();
					const result: unknown = value.apply(object, args);
					if (--left > 0) return result;
					state.failed = true;
					state.last = short(prepared ?? String(args[0]));
					real.close();
					return off();
				};
			},
		});
	const close = (): void => {
		if (!state.failed) real.close();
	};
	return { db: watch(real), state, close };
}

test("stage 2: the power fails after any statement, and the next start does what is left", () => {
	const folder = newFolder();
	for (let n = 1; n <= 100; n++) {
		const file = join(folder, `${n}.db`);
		const interrupted = powerFails(file, n);
		let end: unknown;
		try {
			migrate(interrupted.db, PLANNED);
		} catch (err) {
			end = err;
		}
		interrupted.close();
		if (!interrupted.state.failed) {
			assert.equal(end, undefined, "a start without a power cut");
			return;
		}
		const when = `the power failed right after ${interrupted.state.last}`;
		const db = new DatabaseSync(file);
		try {
			assert.doesNotThrow(() => migrate(db, PLANNED), `${when}, and the next start`);
			assert.deepEqual(contents(db), UP_TO_DATE, `${when}, and this is there after the next start`);
		} finally {
			db.close();
		}
	}
	assert.fail("four steps took more than 100 statements");
});
