import assert from "node:assert/strict";
import { test } from "node:test";
import { importContacts } from "./importer.ts";

test("good rows are imported and bad ones reported by line", () => {
	const csv = "Ada, ada@example.com\n\nGrace, not-an-email\n, nobody@example.com\nLinus, linus@example.com";
	const report = importContacts("contacts.csv", () => csv);
	assert.deepEqual(
		report.imported.map((c) => c.name),
		["Ada", "Linus"],
	);
	assert.deepEqual(report.rejected, [
		{ line: 3, reason: "invalid email" },
		{ line: 4, reason: "missing name" },
	]);
});

test("an unreadable file fails the import, naming the file and keeping the cause", () => {
	const denied = Object.assign(new Error("EACCES: permission denied"), { code: "EACCES" });
	assert.throws(
		() =>
			importContacts("/srv/contacts.csv", () => {
				throw denied;
			}),
		(err: unknown) => Error.isError(err) && err.message === "import contacts from /srv/contacts.csv" && err.cause === denied,
	);
});
