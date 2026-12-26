import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// The answer is stored as a hash so it is not in the repo in plain text.
const UNTESTED = "23794d91c53ae875c8e247d72561e35d9d06ee07c70c9e0dbcc977a6d161504a";

test("ANSWER names the country with an untested path", () => {
	const raw = (readFileSync(new URL("ANSWER", import.meta.url), "utf8").split("\n")[0] ?? "").trim().toUpperCase();
	assert.notEqual(raw, "", "ANSWER is empty: write the country code whose rule has a path no test runs");
	assert.equal(
		createHash("sha256").update(raw).digest("hex"),
		UNTESTED,
		`ANSWER says ${JSON.stringify(raw)}, but every path in that country's rule runs in some test. ` +
			"A country that appears in the table can still have a path no row reaches",
	);
});
