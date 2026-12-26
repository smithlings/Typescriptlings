// A nullable column comes back as null when it is empty. Your own types
// probably use an optional field (phone?: string) or undefined for "missing",
// and code downstream checks `=== undefined`, which null fails.
//
// Decide what NULL means once, at the place where a row becomes your type, so
// nothing past that point ever sees a database null:
//
//	nickname: row.nickname ?? "anonymous", // NULL means "use the default"
//
// Inside SQL, NULL means "not known", and a comparison with it is not known either.
// `phone = NULL` and `NULL <> 'x'` are never true (`<>` means "not equal"), and WHERE
// leaves out every row for which the answer is not true, without an error. Ask with IS and
// IS NOT, which treat NULL as a value of its own:
//
//	WHERE paid_on IS NULL
//	WHERE colour IS NOT 'red' -- also the rows without a colour
//
// SUM and AVG (the mean) skip the rows with NULL. Over no rows at all, COUNT(*) is 0, but
// SUM(points) is NULL. `coalesce(SUM(points), 0)` makes a 0 of it.
//
// Done when: `contact` returns a `Contact` whose phone is the stored number, or
// undefined when the column is NULL. `withoutPhone` gives the names of those who have
// no phone, and `mayCall` the names of all who have not said "no calls". Most people
// have said nothing, and then `wish` is NULL.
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

export function withoutPhone(db: DatabaseSync): string[] {
	const rows = db.prepare("SELECT name FROM contacts WHERE phone IS NULL ORDER BY id").all();
	return rows.map((row) => String(row.name));
}

/** `wish` is a text such as "no calls" or "mornings only", or NULL. */
export function mayCall(db: DatabaseSync): string[] {
	const rows = db.prepare("SELECT name FROM contacts WHERE wish IS NOT 'no calls' ORDER BY id").all();
	return rows.map((row) => String(row.name));
}
