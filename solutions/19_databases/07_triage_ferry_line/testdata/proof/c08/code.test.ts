import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { handOutKeys } from "./code.ts";

test("every passenger gets a key for the cabin that was checked", () => {
	const db = new DatabaseSync(":memory:");
	db.exec("CREATE TABLE keys (cabin TEXT NOT NULL, name TEXT NOT NULL)");
	const inTransaction = (work: () => void): void => {
		db.exec("BEGIN");
		try {
			work();
			db.exec("COMMIT");
		} catch (err) {
			db.exec("ROLLBACK");
			throw err;
		}
	};
	const booking = { id: 7, cabin: "B12" };
	handOutKeys(db, booking, ["Ada", "Ben"], inTransaction);
	const keys = db.prepare("SELECT cabin, name FROM keys").all();
	assert.deepEqual(
		keys.map((k) => ({ ...k })),
		[
			{ cabin: "B12", name: "Ada" },
			{ cabin: "B12", name: "Ben" },
		],
	);
	assert.throws(() => handOutKeys(db, { id: 8, cabin: null }, ["Cem"], inTransaction), /booking 8 has no cabin/);
});
