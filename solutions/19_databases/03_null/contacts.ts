// A nullable column comes back as null when it is empty. Your own types
// probably use an optional field (phone?: string) or undefined for "missing",
// and code downstream checks `=== undefined`, which null fails.
//
// Decide what NULL means once, at the place where a row becomes your type, so
// nothing past that point ever sees a database null:
//
//	nickname: row.nickname ?? "anonymous", // NULL means "use the default"
//
// Done when: `contact` returns a `Contact` whose phone is the stored number, or
// undefined when the column is NULL.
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
		phone: row.phone === null ? undefined : String(row.phone),
	};
}
