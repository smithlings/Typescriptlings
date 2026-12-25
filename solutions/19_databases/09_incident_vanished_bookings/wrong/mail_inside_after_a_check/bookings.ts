// Wrong: checks the order, sends the mail and only then runs COMMIT, which can still fail
// Caught by: a booking that is refused at the very end is not confirmed
import type { DatabaseSync } from "node:sqlite";
import type { Mail } from "./app.ts";
import { addExtra, type ExtraOrder, extrasOf } from "./extras.ts";

export interface BookingRequest {
	guest: string;
	email: string;
	pitch: string;
	arrival: string;
	nights: number;
	extras: ExtraOrder[];
}

export interface Arrival {
	reference: string;
	guest: string;
	field: string;
	arrival: string;
	nights: number;
	extras: string[];
}

function confirmation(reference: string, request: BookingRequest): Mail {
	const nights = request.nights === 1 ? "1 night" : `${request.nights} nights`;
	return {
		to: request.email,
		text: `${reference}: pitch ${request.pitch} from ${request.arrival} for ${nights} is yours, ${request.guest}.`,
	};
}

export class Bookings {
	readonly #db: DatabaseSync;
	readonly #sendMail: (mail: Mail) => void;

	readonly #log: (err: unknown) => void;

	constructor(db: DatabaseSync, sendMail: (mail: Mail) => void, log: (err: unknown) => void) {
		this.#log = log;
		this.#db = db;
		this.#sendMail = sendMail;
	}

	/** Saves the booking with its extras, and confirms it to the guest. */
	book(reference: string, request: BookingRequest): void {
		this.#db.exec("BEGIN IMMEDIATE");
		try {
			this.#db
				.prepare("INSERT INTO bookings (reference, guest, email, pitch, arrival, nights) VALUES (?, ?, ?, ?, ?, ?)")
				.run(reference, request.guest, request.email, request.pitch, request.arrival, request.nights);
			for (const extra of request.extras) addExtra(this.#db, reference, extra);
			if (this.#db.prepare("PRAGMA foreign_key_check").all().length > 0) throw new Error("the order names something that does not exist");
			try {
				this.#sendMail(confirmation(reference, request));
			} catch (err) {
				this.#log(err);
			}
			this.#db.exec("COMMIT");
		} catch (err) {
			if (this.#db.isTransaction) this.#db.exec("ROLLBACK");
			throw err;
		}
	}

	/** The list at the reception: who arrives from this day on. */
	arrivals(from: string): Arrival[] {
		const rows = this.#db
			.prepare(`SELECT b.reference, b.guest, b.arrival, b.nights, p.field FROM bookings b
				JOIN pitches p ON p.id = b.pitch WHERE b.arrival >= ? ORDER BY b.arrival, b.guest`)
			.all(from);
		return rows.map((row) => ({
			reference: String(row.reference),
			guest: String(row.guest),
			field: String(row.field),
			arrival: String(row.arrival),
			nights: Number(row.nights),
			extras: extrasOf(this.#db, String(row.reference)),
		}));
	}
}
