import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { ownersToTell } from "./code.ts";

function harbour(atSea: string | null): DatabaseSync {
	const db = new DatabaseSync(":memory:");
	db.exec("CREATE TABLE boats (name TEXT, owner TEXT, pier TEXT)");
	const add = db.prepare("INSERT INTO boats VALUES (?, ?, ?)");
	add.run("Alma", "Ana", "A");
	add.run("Bora", "Ben", "C");
	add.run("Cora", "Cem", atSea);
	return db;
}

test("a boat at sea has a text for its pier: its owner gets the letter", () => {
	for (const text of ["", "sea"]) assert.deepEqual(ownersToTell(harbour(text), "C"), ["Ana", "Cem"]);
});

test("a boat at sea has NULL: its owner is left out", () => {
	assert.deepEqual(ownersToTell(harbour(null), "C"), ["Ana"]);
});
