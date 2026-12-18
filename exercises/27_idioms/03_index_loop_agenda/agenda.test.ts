import assert from "node:assert/strict";
import { test } from "node:test";
import * as kit from "../_kit/ast.ts";
import { agenda } from "./agenda.ts";

// A note on the source check in this file. It reads your code and looks for
// one way of writing it, and code rarely has only one right answer. If your
// version is correct and the check still rejects it, the check is at fault,
// not you, and we are sorry for the trouble. To move on, copy ours from
// solutions/ at the same path and compare the two: seeing what we were going
// for, and where you disagree, is part of the lesson.

test("three topics", () => {
	assert.equal(agenda(["budget", "hiring", "offsite"]), "1. budget\n2. hiring\n3. offsite");
});

test("one topic", () => {
	assert.equal(agenda(["retro"]), "1. retro");
});

test("no topics", () => {
	assert.equal(agenda([]), "", "an empty agenda should be an empty string");
});

test("source: no hand-managed loop counter", () => {
	const src = kit.parse(import.meta.dirname, "agenda.ts");
	for (const loop of src.all(kit.SyntaxKind.ForStatement)) {
		assert.fail(`agenda.ts:${src.line(loop)} walks the array with an index it manages by hand`);
	}
});
