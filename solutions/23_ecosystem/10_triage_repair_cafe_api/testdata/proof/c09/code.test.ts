import assert from "node:assert/strict";
import { test } from "node:test";
import { visit } from "./code.ts";

test("only days of the calendar", () => {
	const status = (day: string) => visit({ school: "Mill Lane", day });
	assert.equal(status("2026-03-14"), 201);
	assert.equal(status("2028-02-29"), 201);
	for (const day of ["2026-02-30", "2026-02-29", "2026-13-01", "14.03.2026", "2026-3-14", "soon", ""]) assert.equal(status(day), 400, day);
});
