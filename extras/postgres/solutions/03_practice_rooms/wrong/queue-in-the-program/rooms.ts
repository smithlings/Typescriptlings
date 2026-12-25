// Wrong: a queue for each room, which the other server does not have
// Caught by: two pupils book on two servers at the same time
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

const queues = new Map<string, Promise<void>>();

export async function bookRoom(pool: Pool, booking: Booking, signal: AbortSignal): Promise<void> {
	for (let pause = 2; ; pause = Math.min(2 * pause, 200)) {
		signal.throwIfAborted();
		try {
			const turn = (queues.get(booking.room) ?? Promise.resolve()).then(() => tryToBook(pool, booking));
			queues.set(
				booking.room,
				turn.catch(() => {}),
			);
			return await turn;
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
		await client.query("BEGIN");
		const taken = await client.query("SELECT 1 FROM bookings WHERE room = $1 AND starts < $3 AND ends > $2", [room, starts, ends]);
		if (taken.rows.length > 0) throw new RoomTaken(`${room} is taken`);
		await client.query("INSERT INTO bookings (room, pupil, starts, ends) VALUES ($1, $2, $3, $4)", [room, pupil, starts, ends]);
		await client.query("COMMIT");
	} catch (err) {
		await client.query("ROLLBACK").catch(() => {});
		throw err;
	} finally {
		client.release();
	}
}
