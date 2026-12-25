// Wrong: lets SQL subtract, and sells at the price for a number of seats that has passed
// Caught by: each price fits the seats that were left before that sale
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
	const left = seatsLeft(db, showId);
	if (left < seats) throw new SoldOutError(`${left} seats left, ${seats} wanted`);
	const priceCents = priceOf(left) * seats;

	db.exec("BEGIN");
	try {
		db.prepare("UPDATE shows SET seats_left = seats_left - ? WHERE id = ?").run(seats, showId);
		db.prepare("INSERT INTO sales (show_id, seats, price_cents) VALUES (?, ?, ?)").run(showId, seats, priceCents);
		db.exec("COMMIT");
	} catch (err) {
		if (db.isTransaction) db.exec("ROLLBACK");
		throw err;
	}
	return priceCents;
}
