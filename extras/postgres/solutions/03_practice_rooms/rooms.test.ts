import assert from "node:assert/strict";
import { test } from "node:test";
import { type Database, database, headStart, inUse, within } from "../../_kit/postgres.ts";
import { type Booking, bookRoom, RoomTaken } from "./rooms.ts";

// The same code a second time, as it runs on another server: the two share no variables.
const second = "./rooms.ts?second-server";
const otherServer = (await import(second)) as typeof import("./rooms.ts");

const SCHOOL = `
	CREATE TABLE rooms (name text PRIMARY KEY);
	CREATE TABLE bookings (
		room   text        NOT NULL REFERENCES rooms,
		pupil  text        NOT NULL,
		starts timestamptz NOT NULL,
		ends   timestamptz NOT NULL
	);
	INSERT INTO rooms VALUES ('room 4'), ('room 5');`;

/** A booking on a Tuesday, such as ("Ada", "15:00", "16:00"). */
const at = (pupil: string, starts: string, ends: string, room = "room 4"): Booking => ({
	room,
	pupil,
	starts: `2026-03-03T${starts}:00Z`,
	ends: `2026-03-03T${ends}:00Z`,
});

const stored = async (db: Database): Promise<string[]> =>
	(
		await db.query<{ line: string }>(`SELECT concat_ws(' ', room, to_char(starts AT TIME ZONE 'UTC', 'HH24:MI'), pupil) AS line
			FROM bookings ORDER BY room, starts, pupil`)
	).map((r) => r.line);

/** What the app says to a pupil. */
const answer = (call: Promise<void>): Promise<string> =>
	call.then(
		() => "yes",
		(err: unknown) => (err instanceof RoomTaken || err instanceof otherServer.RoomTaken ? "RoomTaken" : `the error "${err}"`),
	);

const never = new AbortController().signal;

test("a room can be booked when nobody has it at that time", async (t) => {
	const db = await database(t, SCHOOL);
	const pool = db.pool();
	const book = (b: Booking): Promise<string> => answer(bookRoom(pool, b, never));
	assert.equal(await book(at("Ada", "15:00", "16:00")), "yes");
	assert.equal(await book(at("Ben", "16:00", "17:00")), "yes", "Ben starts when Ada ends");
	assert.equal(await book(at("Cleo", "14:00", "15:00")), "yes", "Cleo ends when Ada starts");
	assert.equal(await book(at("Dora", "15:00", "16:00", "room 5")), "yes", "another room");
	for (const [starts, ends] of [
		["15:00", "16:00"],
		["15:20", "15:40"],
		["13:00", "18:00"],
		["16:59", "18:00"],
		["13:00", "14:01"],
	] as const)
		assert.equal(await book(at("Emil", starts, ends)), "RoomTaken", `${starts} to ${ends}, and room 4 is taken from 14:00 to 17:00`);
	assert.deepEqual(await stored(db), ["room 4 14:00 Cleo", "room 4 15:00 Ada", "room 4 16:00 Ben", "room 5 15:00 Dora"]);
	assert.equal(inUse(pool), 0, "connections that did not go back to the pool");
});

// While Ada books, Ben books on another server, just before one of the statements that bookRoom
// sends for Ada. Each statement has its turn.
test("two pupils book on two servers at the same time", async (t) => {
	const db = await database(t, SCHOOL);
	for (let n = 1; ; n++) {
		await db.query("DELETE FROM bookings");
		let seen = 0;
		let ben: Promise<string> | undefined;
		const pool = db.pool({
			async before() {
				if (++seen !== n) return;
				ben = answer(otherServer.bookRoom(db.pool({ application_name: "other server" }), at("Ben", "15:30", "16:30"), never));
				await headStart(db, "other server", ben);
			},
		});
		const ada = await within(30_000, answer(bookRoom(pool, at("Ada", "15:00", "16:00"), never)), "Ada had no answer after 30 seconds");
		if (ben === undefined) return; // bookRoom sends fewer statements than that
		const answers = [ada, await within(30_000, ben, "Ben had no answer after 30 seconds")];
		const inTable = await stored(db);
		assert.ok(
			inTable.length < 2,
			`Ada and Ben booked room 4 for the same time, the app said ${answers.join(" and ")}, and both are in the table`,
		);
		assert.deepEqual(answers.toSorted(), ["RoomTaken", "yes"], `what the app said to Ada and Ben; in the table is ${inTable}`);
	}
});

test("many pupils want the same hour", async (t) => {
	const db = await database(t, SCHOOL);
	const pool = db.pool();
	const names = ["Ada", "Ben", "Cleo", "Dora", "Emil", "Fee", "Gil", "Hana"];
	const same = names.map((name) => answer(bookRoom(pool, at(name, "15:00", "16:00"), never)));
	const other = answer(bookRoom(pool, at("Ida", "15:00", "16:00", "room 5"), never));
	const answers = await within(40_000, Promise.all(same), "eight pupils had no answer after 40 seconds");
	assert.deepEqual(answers.toSorted(), [...Array<string>(7).fill("RoomTaken"), "yes"]);
	assert.equal(await other, "yes", "Ida wanted another room");
	assert.equal((await stored(db)).length, 2);
	assert.equal(inUse(pool), 0, "connections that did not go back to the pool");
});

/** Makes Postgres refuse the first bookings with this code. The sequence counts the tries, because a rollback does not turn it back. */
const refusing = (code: string, times: number): string => `${SCHOOL}
	CREATE SEQUENCE tries;
	CREATE FUNCTION refuse() RETURNS trigger LANGUAGE plpgsql AS $$
	BEGIN
		IF nextval('tries') <= ${times} THEN
			RAISE EXCEPTION 'made up by the test' USING ERRCODE = '${code}';
		END IF;
		RETURN NEW;
	END $$;
	CREATE TRIGGER refuse BEFORE INSERT ON bookings FOR EACH ROW EXECUTE FUNCTION refuse();`;

const tries = async (db: Database): Promise<number> => Number((await db.query<{ n: string }>("SELECT last_value AS n FROM tries"))[0]!.n);

test("a transaction that Postgres stopped runs again", async (t) => {
	for (const code of ["40001", "40P01"]) {
		const db = await database(t, refusing(code, 6));
		const book = answer(bookRoom(db.pool(), at("Ada", "15:00", "16:00"), never));
		assert.equal(
			await within(30_000, book, "no answer after 30 seconds"),
			"yes",
			`Postgres stopped the transaction six times with ${code}`,
		);
		assert.deepEqual(await stored(db), ["room 4 15:00 Ada"]);
	}
});

test("any other error reaches the caller after one try", async (t) => {
	const db = await database(t, refusing("P0001", 1_000_000));
	const book = bookRoom(db.pool(), at("Ada", "15:00", "16:00"), AbortSignal.timeout(5000));
	await assert.rejects(within(15_000, book, "no answer after 15 seconds"), { code: "P0001" });
	assert.equal(await tries(db), 1, "the number of tries, for an error that does not go away");
	await assert.rejects(bookRoom(db.pool(), at("Ada", "15:00", "16:00", "room 13"), AbortSignal.timeout(5000)), /foreign key|P0001|made up/);
});

test("an aborted signal ends the tries", async (t) => {
	const db = await database(t, refusing("40001", 1_000_000));
	const stop = new AbortController();
	const why = new Error("the pupil closed the app");
	let sent = 0;
	const pool = db.pool({
		before(sql) {
			if (/insert/i.test(sql) && ++sent === 3) stop.abort(why);
		},
	});
	const isWhy = (err: unknown): boolean => err === why || (err instanceof Error && err.cause === why);
	const book = bookRoom(pool, at("Ada", "15:00", "16:00"), stop.signal);
	await assert.rejects(within(15_000, book, "the signal aborted during the third try, and 15 seconds later it was still trying"), isWhy);
	assert.equal(await tries(db), 3, "the number of tries, and the signal aborted during the third");
	await assert.rejects(bookRoom(pool, at("Ada", "15:00", "16:00"), stop.signal), isWhy);
	assert.equal(await tries(db), 3, "the number of tries, and the signal had aborted before the call");
	assert.equal(inUse(pool), 0, "connections that did not go back to the pool");
});
