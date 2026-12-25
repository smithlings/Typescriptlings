// Sound: the UPDATE names only the columns that were sent, so another program that writes the phone at that moment keeps its change
import type { DatabaseSync } from "node:sqlite";
import { z } from "zod";

/** A row of the table "members". The table has one more column, `role`. */
export interface Member {
	name: string;
	phone: string | null;
	about: string | null;
}

function read(db: DatabaseSync, id: number): Member {
	const row = db.prepare("SELECT name, phone, about FROM members WHERE id = ?").get(id);
	if (row === undefined) throw new Error(`there is no member ${id}`);
	const text = (value: unknown): string | null => (value === null ? null : String(value));
	return { name: String(row.name), phone: text(row.phone), about: text(row.about) };
}

const Change = z.strictObject({
	name: z.string().optional(),
	phone: z.string().nullable().optional(),
	about: z.string().nullable().optional(),
});

export function updateMember(db: DatabaseSync, id: number, text: string): Member {
	const change = Object.entries(Change.parse(JSON.parse(text)));
	if (change.length > 0) {
		const list = change.map(([name]) => `${name} = ?`).join(", ");
		db.prepare(`UPDATE members SET ${list} WHERE id = ?`).run(...change.map(([, value]) => value), id);
	}
	return read(db, id);
}
