// I AM NOT DONE

// Two processes of a box office sell seats from one database file. Each reads
// how many are left, works out the price and writes the new number. When both
// read before either writes, the second write wipes out the first. That is a
// lost update, and a test with one connection never sees it.
//
// A transaction does more than keep changes together: it can also keep others
// out. SQLite has more than one way to begin one, and they differ in when they
// take the write lock, which only one connection (one open `DatabaseSync`) can hold
// at a time. A plain BEGIN takes none until a statement needs it.
// The file is in WAL mode, where readers and writers do not wait for each other.
//
// Done when: `sellSeats` behaves as if one sale happened after the other:
//  - Every sale counts, and its price is priceOf(left) times the seats, where
//    left is what was left just before it, in the order of the ids in sales.
//  - With too few seats left it throws a `SoldOutError`.
//  - If another sale happens during this one and there are enough seats, this
//    sale must still succeed. The other may throw "database is locked".
//  - A sale that throws changes nothing, leaves no transaction open and throws
//    the original error.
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
		db.prepare("UPDATE shows SET seats_left = ? WHERE id = ?").run(left - seats, showId);
		db.prepare("INSERT INTO sales (show_id, seats, price_cents) VALUES (?, ?, ?)").run(showId, seats, priceCents);
		db.exec("COMMIT");
	} catch (err) {
		if (db.isTransaction) db.exec("ROLLBACK");
		throw err;
	}
	return priceCents;
}
