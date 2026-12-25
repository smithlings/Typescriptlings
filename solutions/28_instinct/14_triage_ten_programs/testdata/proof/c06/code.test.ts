import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { shoppingList } from "./code.ts";

test("each id counts as a value, whatever is in it", () => {
	const db = new DatabaseSync(":memory:");
	db.exec(`CREATE TABLE ingredients (recipe TEXT, name TEXT, amount TEXT);
		INSERT INTO ingredients VALUES ('r1', 'salt', '5 g'), ('r2', 'flour', '500 g'), ('r3', 'milk', '1 l')`);
	const names = (...ids: string[]): unknown[] => shoppingList(db, ids).map((row) => row["name"]);
	assert.deepEqual(names("r1", "r2"), ["flour", "salt"]);
	assert.deepEqual(names("r1", "') OR 1=1 --"), ["salt"]);
	assert.deepEqual(names("nothing"), []);
});
