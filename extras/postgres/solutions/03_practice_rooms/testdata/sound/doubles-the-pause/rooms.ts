// Sound: each pause is twice as long as the one before
import { setTimeout } from "node:timers/promises";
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
	for (let pause = 10; ; pause *= 2) {
		signal.throwIfAborted();
		try {
			return await tryToBook(pool, booking);
		} catch (err) {
			if (!(err instanceof DatabaseError && (err.code === "40001" || err.code === "40P01"))) throw err;
		}
		await setTimeout(pause, undefined, { signal });
	}
}

async function tryToBook(pool: Pool, { room, pupil, starts, ends }: Booking): Promise<void> {
	const client = await pool.connect();
	let broken = false;
	try {
		await client.query("BEGIN ISOLATION LEVEL SERIALIZABLE");
		const taken = await client.query("SELECT 1 FROM bookings WHERE room = $1 AND starts < $3 AND ends > $2", [room, starts, ends]);
		if (taken.rows.length > 0) throw new RoomTaken(`${room} is taken`);
		await client.query("INSERT INTO bookings (room, pupil, starts, ends) VALUES ($1, $2, $3, $4)", [room, pupil, starts, ends]);
		await client.query("COMMIT");
	} catch (err) {
		await client.query("ROLLBACK").catch(() => {
			broken = true;
		});
		throw err;
	} finally {
		client.release(broken);
	}
}
