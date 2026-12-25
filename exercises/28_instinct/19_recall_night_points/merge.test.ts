import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { type TestContext, test } from "node:test";
import { mergeAccounts } from "./merge.ts";

/** Ada has the accounts 1 and 101, Bo 2 and 102, Cem 3 and 103. Dina has only 4. */
function shop(t: TestContext): DatabaseSync {
	const db = new DatabaseSync(":memory:");
	t.after(() => db.close());
	db.exec(`CREATE TABLE accounts (id INTEGER PRIMARY KEY, points INTEGER NOT NULL);
		CREATE TABLE merges (old_id INTEGER PRIMARY KEY, new_id INTEGER NOT NULL);
		INSERT INTO accounts VALUES (1, 10), (2, 20), (3, 0), (4, 400), (101, 1000), (102, 0), (103, 3000);
		INSERT INTO merges VALUES (101, 1), (102, 2), (103, 3);`);
	return db;
}

function state(db: DatabaseSync) {
	const accounts = db.prepare("SELECT id, points FROM accounts ORDER BY id").all();
	const { left } = db.prepare("SELECT count(*) AS left FROM merges").get() ?? {};
	return { points: Object.fromEntries(accounts.map((row) => [row.id, row.points])), left };
}

const merged = { points: { 1: 1010, 2: 20, 3: 3000, 4: 400 }, left: 0 };

/** The same database, but the power fails before step number `last + 1`. A step is any call. */
function withPowerCut(real: DatabaseSync, last: number) {
	const power = { steps: 0, failed: false };
	const step = () => {
		power.failed ||= power.steps++ >= last;
		if (power.failed) throw new Error("the power failed");
	};
	const watch = <T extends object>(thing: T): T =>
		new Proxy(thing, {
			get(target, name) {
				const value: unknown = Reflect.get(target, name, target);
				if (typeof value !== "function") return value;
				return (...args: unknown[]) => {
					if (name === "exec" && typeof args[0] === "string") {
						for (const sql of args[0].split(";").filter((part) => part.trim() !== "")) {
							step();
							Reflect.apply(value, target, [sql]);
						}
						return;
					}
					step();
					const result: unknown = Reflect.apply(value, target, args);
					return name === "prepare" && typeof result === "object" && result !== null ? watch(result) : result;
				};
			},
		});
	return { db: watch(real), power };
}

test("a night without trouble", (t) => {
	const db = shop(t);
	assert.equal(mergeAccounts(db), 3);
	assert.deepEqual(state(db), merged);
	assert.equal(mergeAccounts(db), 0, "the next night there is nothing to do");
	assert.deepEqual(state(db), merged);
});

test("the power fails at some moment, and the job is started again", (t) => {
	for (let last = 0; last < 1_000; last++) {
		const real = shop(t);
		const { db, power } = withPowerCut(real, last);
		let error: unknown;
		try {
			mergeAccounts(db);
		} catch (err) {
			error = err;
		}
		if (!power.failed) return;
		assert.ok(error !== undefined, "the power failed, and the job said that all was well");
		// When the machine is back, the database has only what was finished.
		if (real.isTransaction) real.exec("ROLLBACK");
		try {
			mergeAccounts(real);
		} catch (err) {
			assert.fail(`the power failed after ${last} steps, and the second run threw: ${err}`);
		}
		assert.deepEqual(state(real), merged, `the power failed after ${last} steps, and the second run did not put it right`);
	}
	assert.fail("the job never finished");
});

/** Three ways in which the database says no to the account 103, and how that ends the next day. */
const refusals: [when: string, says: RegExp, start: string, end: string][] = [
	[
		"at the DELETE",
		/account 103 is being audited/,
		`CREATE TRIGGER audit BEFORE DELETE ON accounts WHEN OLD.id = 103
			BEGIN SELECT RAISE(ABORT, 'account 103 is being audited'); END`,
		"DROP TRIGGER audit",
	],
	[
		"at the DELETE, and has rolled back by itself, as it does with a full disk",
		/the disk is full/,
		`CREATE TRIGGER disk BEFORE DELETE ON accounts WHEN OLD.id = 103
			BEGIN SELECT RAISE(ROLLBACK, 'the disk is full'); END`,
		"DROP TRIGGER disk",
	],
	[
		"at the end of the transaction",
		/FOREIGN KEY constraint failed/,
		`CREATE TABLE cards (account_id INTEGER REFERENCES accounts (id) DEFERRABLE INITIALLY DEFERRED);
			INSERT INTO cards VALUES (103)`,
		"DROP TABLE cards",
	],
];
for (const [when, says, start, end] of refusals)
	test(`the database refuses one account ${when}`, (t) => {
		const db = shop(t);
		db.exec(start);
		assert.throws(() => mergeAccounts(db), says);
		assert.equal(db.isTransaction, false, "the connection cannot be used by the next job");
		db.exec(end);
		mergeAccounts(db);
		assert.deepEqual(state(db), merged);
	});
