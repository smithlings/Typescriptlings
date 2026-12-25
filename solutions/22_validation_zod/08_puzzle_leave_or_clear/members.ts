// "What the app does not send stays as it is. null clears it. A text replaces it."
//
// That is the whole description of `PATCH /members/7` in a hiking club. It has been
// repaired twice. After the first repair nobody could get rid of an old phone number.
// After the second, people who changed their name lost the text about themselves.
//
// Done when: `updateMember` takes the text of the request and changes that member:
//  - `name`, `phone` and `about` follow the sentence above. An empty text is a text.
//  - it returns the `Member` as it is stored afterwards, also if nothing was asked for.
//  - it throws an Error, and changes nothing at all, if the text is not a JSON object,
//    if a value has the wrong type, if the name would be cleared, or if there is a
//    field that members may not change themselves.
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
	const old = read(db, id);
	const { name = old.name, phone = old.phone, about = old.about } = change;
	db.prepare("UPDATE members SET name = ?, phone = ?, about = ? WHERE id = ?").run(name, phone, about, id);
	return read(db, id);
}
