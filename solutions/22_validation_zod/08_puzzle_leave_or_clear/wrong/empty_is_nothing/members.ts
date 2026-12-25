// Wrong: an if on the value takes the empty text for "not sent"
// Caught by: an empty text is a text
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
	const change = Change.parse(JSON.parse(text));
	const next = read(db, id);
	if (change.name) next.name = change.name;
	if (change.phone || change.phone === null) next.phone = change.phone;
	if (change.about || change.about === null) next.about = change.about;
	db.prepare("UPDATE members SET name = ?, phone = ?, about = ? WHERE id = ?").run(next.name, next.phone, next.about, id);
	return next;
}
