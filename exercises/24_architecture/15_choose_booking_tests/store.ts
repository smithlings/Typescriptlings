import type { DatabaseSync } from "node:sqlite";

export interface Booking {
	court: number;
	/** Such as "2026-07-14". */
	day: string;
	/** Whole hours. A booking from 9 to 11 leaves the court free from 11. */
	from: number;
	to: number;
	member: string;
}

/** The bookings of the hall. Lists come in any order. */
export interface Store {
	onCourt(court: number, day: string): Booking[];
	ofMember(member: string, day: string): Booking[];
	add(booking: Booking): void;
}

const SCHEMA = `CREATE TABLE IF NOT EXISTS bookings
	(court INTEGER, day TEXT, from_hour INTEGER, to_hour INTEGER, member TEXT) STRICT`;
const SELECT = 'SELECT court, day, from_hour AS "from", to_hour AS "to", member FROM bookings';

/** The store of the website. */
export class SqliteStore implements Store {
	readonly #db: DatabaseSync;

	constructor(db: DatabaseSync) {
		this.#db = db;
		db.exec(SCHEMA);
	}

	onCourt(court: number, day: string): Booking[] {
		return this.#db.prepare(`${SELECT} WHERE court = ? AND day = ?`).all(court, day).map(toBooking);
	}

	ofMember(member: string, day: string): Booking[] {
		return this.#db.prepare(`${SELECT} WHERE member = ? AND day = ?`).all(member, day).map(toBooking);
	}

	add({ court, day, from, to, member }: Booking): void {
		this.#db.prepare("INSERT INTO bookings VALUES (?, ?, ?, ?, ?)").run(court, day, from, to, member);
	}
}

function toBooking(row: Record<string, unknown>): Booking {
	return { court: Number(row.court), day: String(row.day), from: Number(row.from), to: Number(row.to), member: String(row.member) };
}
