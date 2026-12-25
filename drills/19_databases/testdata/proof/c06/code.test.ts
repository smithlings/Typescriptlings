import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { addPoints } from "./code.ts";

test("many reports in the same moment all count", async () => {
	const db = new DatabaseSync(":memory:");
	db.exec("CREATE TABLE teams (name TEXT, points INTEGER); INSERT INTO teams VALUES ('owls', 0)");
	await Promise.all(Array.from({ length: 40 }, async () => {
		await null;
		addPoints(db, "owls", 10);
	}));
	assert.equal(db.prepare("SELECT points FROM teams").get()?.points, 400);
	assert.equal(addPoints(db, "owls", 200), 500);
});
