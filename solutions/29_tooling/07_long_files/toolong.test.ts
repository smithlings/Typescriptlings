import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { countLines, tooLong } from "./toolong.ts";

const HERE = import.meta.dirname;

test("lines are counted the way an editor shows them", () => {
	assert.equal(countLines(""), 0, "an empty file");
	assert.equal(countLines("a\n"), 1, `"a\\n" is one line`);
	assert.equal(countLines("a"), 1, `"a" with no final newline is one line`);
	assert.equal(countLines("a\r\nb\r\n"), 2, "CRLF endings");
	assert.equal(countLines("a\n\nb\n"), 3, "a blank line in the middle counts");
});

test("every long file is listed", () => {
	const got = tooLong(
		[
			{ path: "a.ts", text: "x\n".repeat(5) },
			{ path: "b.ts", text: "x\n".repeat(3) },
			{ path: "c.ts", text: "x\n".repeat(9) },
		],
		4,
	);
	assert.deepEqual(got, ["a.ts: 5 lines (max 4)", "c.ts: 9 lines (max 4)"]);
});

test("run on corpus/, the script rejects exactly the long files", () => {
	const files = readdirSync(join(HERE, "corpus"))
		.sort()
		.map((f) => `corpus/${f}`);
	const r = spawnSync(process.execPath, ["toolong.ts", "--max", "300", ...files], { cwd: HERE, encoding: "utf8" });
	assert.equal(r.status, 1, `exit code ${r.status}, want 1 because two files are over 300 lines\n${r.stderr}`);
	assert.deepEqual(r.stderr.trim().split("\n"), ["corpus/over_301.txt: 301 lines (max 300)", "corpus/over_450.txt: 450 lines (max 300)"]);
});

test("run on short files only, the script lets the commit through", () => {
	const r = spawnSync(process.execPath, ["toolong.ts", "--max", "300", "corpus/exactly_300.txt", "corpus/crlf_300.txt"], {
		cwd: HERE,
		encoding: "utf8",
	});
	assert.equal(r.status, 0, `exit code ${r.status}, want 0: both files have exactly 300 lines\n${r.stderr}`);
});
