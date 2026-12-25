// A music school has rooms where pupils can practise. They book on their phones, and the app
// says no when the room is taken. Last Tuesday two pupils stood in front of room 4 at three
// o'clock, and the app had said yes to both.
//
// The code below is careful: it looks and writes in one transaction. The tables, as the tests
// create them:
//
//	CREATE TABLE rooms (name text PRIMARY KEY);
//	CREATE TABLE bookings (
//		room   text        NOT NULL REFERENCES rooms,
//		pupil  text        NOT NULL,
//		starts timestamptz NOT NULL,
//		ends   timestamptz NOT NULL
//	);
//
// In 19_databases/08_lost_updates two sales wanted to change the same row, and SQLite lets one
// connection write at a time. Postgres lets both write, and here they add two different rows.
// The README of the pack explains what a transaction sees of others, in the section
// "Isolation" (extras/postgres/README.md).
//
// Ask yourself: Which of the two transactions does something wrong?
//
// Done when: `bookRoom` stores a `Booking`, and no two bookings of a room overlap, also
// when several programs call it at the same time. One may start when another ends.
//  - When the room is taken for a part of that time, it throws `RoomTaken`.
//  - When Postgres stops the transaction with 40001 or 40P01, it tries again until the matter
//    is decided. The caller never gets these two errors.
//  - Any other error reaches the caller after one try.
//  - When `signal` has aborted, it starts no new try, and throws `signal.reason` or an error
//    that has it as its `cause`. No connection stays in use.
//
// A short pause before each new try is a good habit. The tests do not check it.
import { setTimeout as sleep } from "node:timers/promises";
import { DatabaseError, type Pool } from "pg";

export interface Booking {
	room: string;
	pupil: string;
	/** Such as "2026-03-03T15:00:00Z". */
	starts: string;
	ends: string;
}

export class RoomTaken extends Error {
	override name = "RoomTaken";
}

export async function bookRoom(pool: Pool, booking: Booking, signal: AbortSignal): Promise<void> {
	for (let pause = 2; ; pause = Math.min(2 * pause, 200)) {
		signal.throwIfAborted();
		try {
			return await tryToBook(pool, booking);
		} catch (err) {
			if (!isStopped(err)) throw err;
		}
		// A random part keeps two programs from meeting again and again.
		await sleep(pause * (0.5 + Math.random()), undefined, { signal });
	}
}

/** Postgres stopped the transaction only because of others. */
const isStopped = (err: unknown): boolean => err instanceof DatabaseError && (err.code === "40001" || err.code === "40P01");

async function tryToBook(pool: Pool, { room, pupil, starts, ends }: Booking): Promise<void> {
	const client = await pool.connect();
	try {
		await client.query("BEGIN ISOLATION LEVEL SERIALIZABLE");
		const taken = await client.query("SELECT 1 FROM bookings WHERE room = $1 AND starts < $3 AND ends > $2", [room, starts, ends]);
		if (taken.rows.length > 0) throw new RoomTaken(`${room} is taken`);
		await client.query("INSERT INTO bookings (room, pupil, starts, ends) VALUES ($1, $2, $3, $4)", [room, pupil, starts, ends]);
		await client.query("COMMIT");
	} catch (err) {
		// When the connection is broken, this fails as well, and the first error says more.
		await client.query("ROLLBACK").catch(() => {});
		throw err;
	} finally {
		client.release();
	}
}
