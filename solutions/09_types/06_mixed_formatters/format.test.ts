import assert from "node:assert/strict";
import { test } from "node:test";
import { type Format, render } from "./format.ts";

const record = { level: "warn", msg: "disk 91% full" };

test("each format renders a record", () => {
	assert.equal(render(record, "text"), "WARN disk 91% full");
	assert.equal(render(record, "json"), '{"level":"warn","msg":"disk 91% full"}');
	assert.equal(render(record, "logfmt"), 'level=warn msg="disk 91% full"');
});

test("values that are not records are marked, not crashed on", () => {
	assert.equal(render({ level: 3 }, "text"), 'UNPARSEABLE {"level":3}');
});

test("an unknown format name does not compile", () => {
	// @ts-expect-error: "xml" is not a format
	const f: Format = "xml";
	void f;
});
