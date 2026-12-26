// Wrong: String(null) is the text "null", which looks like a phone
// Caught by: a NULL phone becomes undefined
import type { DatabaseSync } from "node:sqlite";

export interface Contact {
	name: string;
	phone: string | undefined;
}

export function contact(db: DatabaseSync, id: number): Contact | undefined {
	const row = db.prepare("SELECT name, phone FROM contacts WHERE id = ?").get(id);
	if (row === undefined) return undefined;
	return {
		name: String(row.name),
		phone: String(row.phone),
	};
}

export function withoutPhone(db: DatabaseSync): string[] {
	const rows = db.prepare("SELECT name FROM contacts WHERE phone IS NULL ORDER BY id").all();
	return rows.map((row) => String(row.name));
}

/** `wish` is a text such as "no calls" or "mornings only", or NULL. */
export function mayCall(db: DatabaseSync): string[] {
	const rows = db.prepare("SELECT name FROM contacts WHERE wish IS NOT 'no calls' ORDER BY id").all();
	return rows.map((row) => String(row.name));
}
