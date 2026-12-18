import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// The answer is stored as a hash so it is not in the repo in plain text.
const SUBJECT = "960fbbf69534e1638f56c8d9f30e96326a6f74ba7d3da72615344ebb4f200c54";
// The hash of the first 7 characters of the commit id.
const SHORT = "eb7129b18161c6532931cd80e159cd6d0bd9e7238cf254299882363b72f4599a";

const sha256 = (s: string): string => createHash("sha256").update(s).digest("hex");

test("ANSWER names the first commit that prints the wrong total", () => {
	const raw = (readFileSync(new URL("ANSWER", import.meta.url), "utf8").split("\n")[0] ?? "").trim();
	assert.notEqual(raw, "", "ANSWER is empty: write the subject (or short hash) of the first bad commit in it");
	// Accept "git log --oneline" lines: a hash, a space, the subject.
	const oneline = /^([0-9a-f]{7,64}) (.+)$/.exec(raw);
	const ok =
		sha256(raw) === SUBJECT ||
		(oneline !== null && sha256(oneline[2]!) === SUBJECT) ||
		(/^[0-9a-f]{7,64}$/.test(raw) && sha256(raw.slice(0, 7)) === SHORT);
	assert.ok(
		ok,
		`ANSWER says ${JSON.stringify(raw)}, which is not the first commit that prints the wrong total. ` +
			"Check that v1.0 counts as good, main as bad, and that a commit which does not run counts as neither",
	);
});

test("the bundle is intact", (t) => {
	let out: string;
	try {
		out = execFileSync("git", ["bundle", "list-heads", "testdata/history.bundle"], { cwd: import.meta.dirname, encoding: "utf8" });
	} catch {
		t.skip("git is not installed or cannot read the bundle");
		return;
	}
	assert.match(out, /refs\/tags\/v1\.0/, "testdata/history.bundle is damaged: it has no v1.0 tag");
});
