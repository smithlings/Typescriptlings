import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { migrate, type Step } from "./migrate.ts";

// Stage 3: the largest school now has two servers with one database file, in WAL mode as in
// 08_lost_updates. After a release both start at the same moment. Between any two statements
// of one server, the other can do its work, or a part of it. Still each step runs once.
// - When `migrate` returns, on either server, all steps are done.
// - The second server may throw "database is locked" and is started again a little later. The
//   server that began first does not fail because of the second.
// - Do not wait or try again in `migrate`. Whoever opens the database says how long a statement
//   waits for a lock, with `{ timeout: 5000 }`. In these tests nobody waits.

const RELEASE: Step[] = [
	{ id: 1, sql: "CREATE TABLE boats (name TEXT NOT NULL)" },
	{ id: 2, sql: "INSERT INTO boats VALUES ('Tern')" },
	{ id: 3, sql: "CREATE TABLE pupils (name TEXT NOT NULL); INSERT INTO pupils VALUES ('Ida')" },
	{ id: 4, sql: "INSERT INTO boats VALUES ('Plover')" },
	{ id: 5, sql: "UPDATE boats SET name = name || '!'" },
];
const UP_TO_DATE = { boats: ["Tern!", "Plover!"], pupils: ["Ida"] };

function contents(db: DatabaseSync): Record<string, string[]> {
	const there = db.prepare("SELECT name FROM sqlite_schema WHERE name IN ('boats', 'pupils') ORDER BY name").all();
	return Object.fromEntries(
		there.map(({ name }) => [
			String(name),
			db
				.prepare(`SELECT name FROM ${name}`)
				.all()
				.map((row) => String(row.name)),
		]),
	);
}

function messages(err: unknown): string {
	return err instanceof Error ? `${err.message} ${messages(err.cause)}`.trim() : "";
}

/** A statement on one line, cut off after 60 letters. */
const short = (sql: string): string => `"${sql.replace(/\s+/g, " ").trim().slice(0, 60)}"`;

/** Nobody can wait for the other here, because both servers run on one thread. */
const withoutWaiting = (sql: string): string => sql.replace(/(busy_timeout\s*[=(]\s*)\d+/gi, (_, name: string) => `${name}0`);

/** A connection that calls `then` after each statement. When one is refused for a lock, `locked` says whether to hide that. */
function watched(real: DatabaseSync, then: (sql: string) => void, locked: () => boolean): DatabaseSync {
	const counted = new Set<unknown>(["get", "all", "run", "exec"]);
	let hidden = false;
	const watch = <T extends object>(target: T, prepared?: string): T =>
		new Proxy(target, {
			get(object, key) {
				if (hidden && key === "isTransaction") return true;
				const value: unknown = Reflect.get(object, key, object);
				if (typeof value !== "function") return value;
				if (key === "prepare") return (sql: string) => watch(value.call(object, withoutWaiting(sql)), sql);
				if (!counted.has(key)) return value.bind(object);
				return (...args: unknown[]) => {
					let result: unknown;
					try {
						result = value.apply(object, key === "exec" ? [withoutWaiting(String(args[0]))] : args);
					} catch (err) {
						// A loop that waits for the lock would never end, so after some rounds the refusals stop.
						if (!messages(err).includes("database is locked") || !locked()) throw err;
						hidden = true;
						return key === "all" ? [] : undefined;
					}
					then(prepared ?? String(args[0]));
					return result;
				};
			},
		});
	return watch(real);
}

/** The first server starts, and after its statement number n the second one does these steps. Whether it came to that. */
function together(file: string, n: number, before: Step[], steps: Step[]): boolean {
	const connections: DatabaseSync[] = [];
	const connect = (): DatabaseSync => {
		const db = new DatabaseSync(file);
		connections.push(db);
		db.exec("PRAGMA synchronous = OFF"); // not waiting for the disk makes this test much faster
		return db;
	};
	try {
		return meet(connect, n, before, steps);
	} finally {
		for (const db of connections) db.close();
	}
}

function meet(connect: () => DatabaseSync, n: number, before: Step[], steps: Step[]): boolean {
	const one = connect();
	one.exec("PRAGMA journal_mode = WAL");
	if (before.length > 0) migrate(one, before);

	const start = (db: DatabaseSync, list = RELEASE): string => {
		try {
			migrate(db, list);
			return "done";
		} catch (err) {
			return messages(err);
		}
	};
	let left = n;
	let refusals = 0;
	let second = "it did not start";
	let when = "";
	let seen: unknown;
	const startSecond = (sql: string): void => {
		if (--left !== 0) return;
		const part = steps.length < RELEASE.length ? ` and got as far as step ${steps.length}` : "";
		when = `the second server started right after the first had sent ${short(sql)}${part}`;
		const nothing = (): void => undefined;
		second = start(
			watched(connect(), nothing, () => ++refusals > 20),
			steps,
		);
		if (second === "done") seen = contents(connect());
	};
	const first = start(watched(one, startSecond, () => false));

	assert.ok(refusals <= 20, `${when}. The first held the lock, and the second asked for it again and again inside \`migrate\``);
	assert.equal(first, "done", left > 0 ? "the first server, alone" : `${when}, and this is what became of the first`);
	assert.deepEqual(contents(connect()), UP_TO_DATE, `${when || "the first server was alone"}, and this was there when the first was done`);
	if (left > 0) return false;
	if (steps.length < RELEASE.length) return true;
	if (second === "done") {
		assert.deepEqual(seen, UP_TO_DATE, `${when}. Its \`migrate\` returned, and this is what was there at that moment`);
	} else {
		assert.match(second, /database is locked/, `${when}, and this is what became of the second`);
		assert.equal(start(connect()), "done", `${when}, met a lock and was started again`);
	}
	assert.deepEqual(contents(connect()), UP_TO_DATE, `${when}, and this is what they left`);
	return true;
}

for (const [title, before] of [
	["an empty database", []],
	["the database of the release before", RELEASE.slice(0, 2)],
] as const) {
	test(`stage 3: two servers start together with ${title}`, (t) => {
		const folder = mkdtempSync(join(tmpdir(), "sailing-"));
		t.after(() => rmSync(folder, { recursive: true, force: true }));
		let n = 1;
		while (together(join(folder, `${n}.db`), n, [...before], RELEASE)) {
			n++;
			assert.ok(n <= 200, "five steps took more than 200 statements");
		}
		assert.ok(n > 1, "the first server sent no statement at all");
	});
}

test("stage 3: the second server does only the first steps, and the first server does the rest", (t) => {
	const folder = mkdtempSync(join(tmpdir(), "sailing-"));
	t.after(() => rmSync(folder, { recursive: true, force: true }));
	for (const { id } of RELEASE.slice(0, -1)) {
		for (let n = 1; together(join(folder, `${id}-${n}.db`), n, [], RELEASE.slice(0, id)); n++) {
			assert.ok(n <= 200, "five steps took more than 200 statements");
		}
	}
});
