import type { DatabaseSync } from "node:sqlite";

/** The tables of the campsite. The office adds and removes extras as the season goes. */
export const SCHEMA = `
	CREATE TABLE pitches (id TEXT PRIMARY KEY, field TEXT NOT NULL, night_cents INTEGER NOT NULL) STRICT;
	CREATE TABLE extras (id TEXT PRIMARY KEY, price_cents INTEGER NOT NULL) STRICT;
	CREATE TABLE bookings (
		reference TEXT PRIMARY KEY,
		guest TEXT NOT NULL,
		email TEXT NOT NULL,
		-- Checked at COMMIT: in spring the office replaces all pitches in one transaction.
		pitch TEXT NOT NULL REFERENCES pitches (id) DEFERRABLE INITIALLY DEFERRED,
		arrival TEXT NOT NULL,
		nights INTEGER NOT NULL
	) STRICT;
	CREATE TABLE booking_extras (
		reference TEXT NOT NULL REFERENCES bookings (reference),
		extra TEXT NOT NULL REFERENCES extras (id),
		quantity INTEGER NOT NULL,
		PRIMARY KEY (reference, extra)
	) STRICT;
`;

export interface Price {
	pitch: string;
	nightCents: number;
}

/** Runs every night with the price list of the office: all prices change, or none. */
export function importPrices(db: DatabaseSync, prices: readonly Price[]): void {
	db.exec("BEGIN IMMEDIATE");
	try {
		for (const { pitch, nightCents } of prices) {
			const { changes } = db.prepare("UPDATE pitches SET night_cents = ? WHERE id = ?").run(nightCents, pitch);
			if (changes === 0) throw new Error(`price list: there is no pitch ${pitch}`);
		}
		db.exec("COMMIT");
	} catch (err) {
		db.exec("ROLLBACK");
		throw err;
	}
}
