// Wrong: reads inside a plain BEGIN, which takes no lock, so the write is refused after another sale
// Caught by: two sales at the same time both go through
import type { DatabaseSync } from "node:sqlite";

export class SoldOutError extends Error {
	override name = "SoldOutError";
}

function seatsLeft(db: DatabaseSync, showId: number): number {
	const left = db.prepare("SELECT seats_left FROM shows WHERE id = ?").get(showId)?.seats_left;
	if (typeof left !== "number") throw new Error(`no show ${showId}`);
	return left;
}

/** Sells seats for a show and returns the price. priceOf gives the price of one seat for the number left. */
export function sellSeats(db: DatabaseSync, showId: number, seats: number, priceOf: (left: number) => number): number {
	db.exec("BEGIN");
	try {
		const left = seatsLeft(db, showId);
		if (left < seats) throw new SoldOutError(`${left} seats left, ${seats} wanted`);
		const priceCents = priceOf(left) * seats;
		db.prepare("UPDATE shows SET seats_left = ? WHERE id = ?").run(left - seats, showId);
		db.prepare("INSERT INTO sales (show_id, seats, price_cents) VALUES (?, ?, ?)").run(showId, seats, priceCents);
		db.exec("COMMIT");
		return priceCents;
	} catch (err) {
		if (db.isTransaction) db.exec("ROLLBACK");
		throw err;
	}
}
