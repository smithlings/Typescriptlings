// Wrong: serializable, and the error of Postgres goes to the pupil
// Caught by: two pupils book on two servers at the same time
import type { Pool } from "pg";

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
	signal.throwIfAborted();
	await tryToBook(pool, booking);
}

async function tryToBook(pool: Pool, { room, pupil, starts, ends }: Booking): Promise<void> {
	const client = await pool.connect();
	try {
		await client.query("BEGIN ISOLATION LEVEL SERIALIZABLE");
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
