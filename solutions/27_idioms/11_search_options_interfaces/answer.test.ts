import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

// The answer is stored as a hash so it is not in the repo in plain text. It
// was counted in @types/node 26.6.12; another version may add or remove one.
const ANSWER_SHA256 = "535fa30d7e25dd8a49f1536779734ec8286108d115da5045d77f3b4185d8f790";

test("ANSWER holds the count", () => {
	const line =
		readFileSync(join(import.meta.dirname, "ANSWER"), "utf8")
			.split("\n")[0]
			?.trim() ?? "";
	assert.notEqual(line, "", "ANSWER is empty: write the count on its first line");
	const hash = createHash("sha256").update(line).digest("hex");
	assert.equal(
		hash === ANSWER_SHA256,
		true,
		`ANSWER says ${JSON.stringify(line)}, which is not the count for @types/node 26.6.12. Count interface declarations in fs.d.ts only, not fs/promises.d.ts, and only names that end in Options`,
	);
});
