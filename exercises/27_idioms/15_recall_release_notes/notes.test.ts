import assert from "node:assert/strict";
import { test } from "node:test";
import { releaseNotes } from "./notes.ts";

test("a short release", () => {
	assert.equal(
		releaseNotes("1.4.0", ["Fix login on Safari", "", "Add CSV export"]),
		"## 1.4.0\n\n1. Fix login on Safari\n2. Add CSV export",
		"the notes should be numbered 1 and 2",
	);
});

test("a long release", () => {
	const notes = Array.from({ length: 11 }, (_, i) => `change ${i + 1}`);
	const last = releaseNotes("2.0.0", notes).split("\n").at(-1);
	assert.equal(last, "11. change 11", `the eleventh note was numbered ${JSON.stringify(last)}`);
});

test("nothing to say", () => {
	assert.equal(releaseNotes("1.4.1", ["  "]), "## 1.4.1\n");
});
