// Wrong: writes each field when it comes to it, so half a request is stored
// Caught by: a request that cannot be right changes nothing at all
import type { DatabaseSync } from "node:sqlite";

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

export function updateMember(db: DatabaseSync, id: number, text: string): Member {
	const body: unknown = JSON.parse(text);
	if (typeof body !== "object" || body === null || Array.isArray(body)) throw new Error("the request is not an object");
	for (const [name, value] of Object.entries(body)) {
		if (name !== "name" && name !== "phone" && name !== "about") throw new Error(`nobody may change ${name}`);
		if (typeof value !== "string" && value !== null) throw new Error(`${name} is not a text`);
		db.prepare(`UPDATE members SET ${name} = ? WHERE id = ?`).run(value, id);
	}
	return read(db, id);
}
