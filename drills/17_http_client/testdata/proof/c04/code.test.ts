import assert from "node:assert/strict";
import { test } from "node:test";
import { first } from "./code.ts";

test("Berlin wins although Istanbul was earlier", () => {
	const answers = [
		{ office: "Istanbul", sentAt: "2026-03-09T11:10:00+03:00" },
		{ office: "Berlin", sentAt: "2026-03-09T10:15:00+01:00" },
	];
	assert.equal(first(answers), "Berlin");
	assert.ok(Date.parse(answers[0]!.sentAt) < Date.parse(answers[1]!.sentAt));
});
