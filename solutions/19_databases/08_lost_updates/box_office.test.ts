import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { type TestContext, test } from "node:test";
import { SoldOutError, sellSeats } from "./box_office.ts";

/** Two connections to one new database file, as two processes would have. */
function open(t: TestContext, seats: number): [DatabaseSync, DatabaseSync] {
	const dir = mkdtempSync(join(tmpdir(), "typescriptlings-box-office-"));
	const a = new DatabaseSync(join(dir, "shows.db"));
	const b = new DatabaseSync(join(dir, "shows.db"));
	t.after(() => {
		a.close();
		b.close();
		rmSync(dir, { recursive: true, force: true });
	});
	a.exec("PRAGMA journal_mode = WAL");
	a.exec("CREATE TABLE shows (id INTEGER PRIMARY KEY, seats_left INTEGER NOT NULL CHECK (seats_left >= 0))");
	a.exec("CREATE TABLE sales (id INTEGER PRIMARY KEY, show_id INTEGER, seats INTEGER, price_cents INTEGER)");
	a.prepare("INSERT INTO shows VALUES (1, ?)").run(seats);
	return [a, b];
}

const priceOf = (left: number): number => (left > 5 ? 2000 : 3500);
const seatsLeft = (db: DatabaseSync): unknown => db.prepare("SELECT seats_left FROM shows WHERE id = 1").get()?.seats_left;
const sales = (db: DatabaseSync): unknown[][] =>
	db
		.prepare("SELECT seats, price_cents FROM sales ORDER BY id")
		.all()
		.map((r) => [r.seats, r.price_cents]);

function outcome(sell: () => unknown): string {
	try {
		sell();
		return "sold";
	} catch (err) {
		return err instanceof SoldOutError ? "sold out" : String(err);
	}
}

/**
 * Sells on a, and sells on b at the moment a works out its price. When b is
 * told that the database is locked, it tries again after a is done.
 */
function overlap(a: DatabaseSync, b: DatabaseSync, seatsA: number, seatsB: number): { first: string; second: string } {
	const sellOnB = (): string => outcome(() => sellSeats(b, 1, seatsB, priceOf));
	let second = "";
	const first = outcome(() =>
		sellSeats(a, 1, seatsA, (left) => {
			second ||= sellOnB();
			return priceOf(left);
		}),
	);
	if (second.includes("database is locked")) second = sellOnB();
	return { first, second };
}

test("a sale takes the seats and stores the price", (t) => {
	const [a] = open(t, 10);
	assert.equal(sellSeats(a, 1, 2, priceOf), 4000);
	assert.equal(seatsLeft(a), 8);
	assert.deepEqual(sales(a), [[2, 4000]]);
});

test("two sales at the same time both go through", (t) => {
	const [a, b] = open(t, 10);
	assert.deepEqual(overlap(a, b, 2, 5), { first: "sold", second: "sold" }, "there were seats for both");
});

test("two sales at the same time both count", (t) => {
	const [a, b] = open(t, 10);
	overlap(a, b, 2, 5);
	const sold = sales(a).reduce((sum, [seats]) => sum + Number(seats), 0);
	assert.equal(seatsLeft(a), 10 - sold, `10 seats, ${sold} of them sold, and the show says ${seatsLeft(a)} are left`);
});

test("a sale just before BEGIN counts as well", (t) => {
	const [a, b] = open(t, 10);
	let other = "";
	const sellFirst = (sql: string): void => {
		if (other === "" && /^\s*BEGIN/i.test(sql)) other = outcome(() => sellSeats(b, 1, 5, priceOf));
	};
	const { exec, prepare } = a;
	a.exec = (sql) => {
		sellFirst(sql);
		exec.call(a, sql);
	};
	a.prepare = (...args) => {
		sellFirst(args[0]);
		return prepare.apply(a, args);
	};
	assert.equal(
		outcome(() => sellSeats(a, 1, 2, priceOf)),
		"sold",
		"there were seats for both",
	);
	const sold = sales(a).reduce((sum, [seats]) => sum + Number(seats), 0);
	assert.equal(
		seatsLeft(a),
		10 - sold,
		`another sale was done just before BEGIN: ${sold} of 10 seats are sold, and the show says ${seatsLeft(a)} are left`,
	);
	if (other === "sold")
		assert.deepEqual(
			sales(a),
			[
				[5, 10_000],
				[2, 7000],
			],
			"5 seats were left when the second sale got its price",
		);
});

test("each price fits the seats that were left before that sale", (t) => {
	const [a, b] = open(t, 10);
	overlap(a, b, 2, 5);
	let left = 10;
	for (const [seats, price] of sales(a)) {
		const want = priceOf(left) * Number(seats);
		assert.equal(price, want, `${seats} seats were sold when ${left} were left, for ${price} cents instead of ${want}`);
		left -= Number(seats);
	}
});

test("the last seats are sold once", (t) => {
	const [a, b] = open(t, 3);
	const { first, second } = overlap(a, b, 2, 2);
	assert.deepEqual([first, second].sort(), ["sold", "sold out"], "3 seats left, and two people want 2 each");
	assert.equal(seatsLeft(a), 1);
	assert.equal(sales(a).length, 1);
});

test("a sale that fails changes nothing and leaves no transaction open", (t) => {
	const [a] = open(t, 3);
	assert.throws(() => sellSeats(a, 1, 4, priceOf), SoldOutError);
	const noPrice = (): number => {
		throw new Error("no price list");
	};
	assert.throws(() => sellSeats(a, 1, 1, noPrice), /no price list/);
	assert.equal(a.isTransaction, false, "a transaction was left open, and it would keep every other process out");
	assert.equal(seatsLeft(a), 3);
	assert.deepEqual(sales(a), []);
});

/** The outcome of a sale during which SQLite raises an error of the given kind, for each of the two writes. */
function refused(t: TestContext, kind: "ABORT" | "ROLLBACK") {
	return ["INSERT ON sales", "UPDATE ON shows"].map((write) => {
		const [a] = open(t, 10);
		a.exec(`CREATE TRIGGER refuse BEFORE ${write} BEGIN SELECT RAISE(${kind}, 'the till is closed'); END`);
		const error = outcome(() => sellSeats(a, 1, 2, priceOf));
		return { write, error, left: seatsLeft(a), sales: sales(a).length, open: a.isTransaction };
	});
}

test("a sale that the database refuses changes nothing", (t) => {
	for (const { write, error, ...state } of refused(t, "ABORT")) {
		assert.match(error, /the till is closed/);
		assert.deepEqual(state, { left: 10, sales: 0, open: false }, `the ${write} failed, and 10 seats should be left and no sale stored`);
	}
});

test("the original error arrives, also when SQLite has rolled back by itself", (t) => {
	for (const { write, error, ...state } of refused(t, "ROLLBACK")) {
		assert.match(error, /the till is closed/, `the ${write} failed with "the till is closed", and SQLite ended the transaction`);
		assert.deepEqual(state, { left: 10, sales: 0, open: false });
	}
});

test("while another process writes, the error says that the database is locked", (t) => {
	const [a, b] = open(t, 3);
	b.exec("BEGIN IMMEDIATE");
	assert.throws(() => sellSeats(a, 1, 1, priceOf), /database is locked/);
	b.exec("ROLLBACK");
	assert.equal(
		outcome(() => sellSeats(a, 1, 1, priceOf)),
		"sold",
		"the other process is done, so this sale can go through",
	);
});
