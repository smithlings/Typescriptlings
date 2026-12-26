import type { DatabaseSync } from "node:sqlite";

function shoppingList(db: DatabaseSync, ids: readonly string[]) {
	const marks = ids.map(() => "?").join(", ");
	const query = `SELECT name, amount FROM ingredients WHERE recipe IN (${marks}) ORDER BY name`;
	return db.prepare(query).all(...ids);
}

export { shoppingList };
