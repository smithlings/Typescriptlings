// Wrong: checks the phone number and stores true as the text about somebody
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
	if (typeof body !== "object" || body === null || Array.isArray(body)) throw new Error("not an object");
	const next = read(db, id);
	for (const [name, value] of Object.entries(body)) {
		if (name === "name" && typeof value === "string") next.name = value;
		else if (name === "phone" && (typeof value === "string" || value === null)) next.phone = value;
		else if (name === "about") next.about = value === null ? null : String(value);
		else throw new Error(`${name} cannot be changed like this`);
	}
	db.prepare("UPDATE members SET name = ?, phone = ?, about = ? WHERE id = ?").run(next.name, next.phone, next.about, id);
	return next;
}
