import type { DatabaseSync } from "node:sqlite";

export const SCHEMA = `
	CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT) STRICT;
	CREATE TABLE appointments (
		id INTEGER PRIMARY KEY,
		customer_id INTEGER NOT NULL REFERENCES customers (id),
		day TEXT NOT NULL,
		time TEXT NOT NULL
	) STRICT;
`;

export interface Customer {
	name: string;
	/** null for those who want no mail. */
	email: string | null;
}

export interface Appointment {
	customerId: number;
	/** Such as "10:30". */
	time: string;
}

export class SalonStore {
	readonly #db: DatabaseSync;

	constructor(db: DatabaseSync) {
		this.#db = db;
	}

	/** The appointments of a day, from morning to evening. */
	appointmentsOn(day: Temporal.PlainDate): Appointment[] {
		return this.#db
			.prepare("SELECT customer_id, time FROM appointments WHERE day = ? ORDER BY time, id")
			.all(day.toString())
			.map((row) => ({ customerId: Number(row.customer_id), time: String(row.time) }));
	}

	customer(id: number): Customer {
		const row = this.#db.prepare("SELECT name, email FROM customers WHERE id = ?").get(id);
		if (row === undefined) throw new Error(`there is no customer ${id}`);
		return { name: String(row.name), email: row.email === null ? null : String(row.email) };
	}
}
