import type { DatabaseSync } from "node:sqlite";

interface Booking {
	id: number;
	cabin: string | null;
}

function handOutKeys(db: DatabaseSync, booking: Booking, names: string[], inTransaction: (work: () => void) => void): void {
	if (booking.cabin === null) throw new Error(`booking ${booking.id} has no cabin`);

	const insert = db.prepare("INSERT INTO keys (cabin, name) VALUES (?, ?)");
	inTransaction(() => {
		for (const name of names) insert.run(booking.cabin!, name);
	});
}

export { handOutKeys };
