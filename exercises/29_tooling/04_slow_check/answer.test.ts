import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// The answer is stored as a hash so it is not in the repo in plain text.
const SLOW = "f060a0c4eb36833c7570db5728684e876cc122e38d103a6323d70173efb76735";

test("ANSWER names the type that makes the check slow", () => {
	const raw = (readFileSync(new URL("ANSWER", import.meta.url), "utf8").split("\n")[0] ?? "").trim();
	assert.notEqual(raw, "", "ANSWER is empty: measure the type check and write the slow type's name in it");
	assert.equal(
		createHash("sha256").update(raw).digest("hex"),
		SLOW,
		`ANSWER says ${JSON.stringify(raw)}, which is not the exported type in events.ts that makes the check slow. ` +
			"A type with a scary definition can be cheap; what costs is how many instantiations the checker makes for it",
	);
});
