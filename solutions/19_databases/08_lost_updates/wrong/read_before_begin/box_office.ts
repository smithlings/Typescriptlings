// Wrong: reads before it takes the lock, so a sale in between is lost
// Caught by: a sale just before BEGIN counts as well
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
	db.exec("BEGIN IMMEDIATE");
	try {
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
