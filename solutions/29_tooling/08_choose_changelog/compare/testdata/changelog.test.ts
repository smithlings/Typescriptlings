import assert from "node:assert/strict";
import { test } from "node:test";
import { changelog } from "./changelog.ts";

test("every line ends with the short hash", () => {
	const notes = changelog([
		{ hash: "a1b2c3d", subject: "feat: add CSV export" },
		{ hash: "c3d4e5f", subject: "fix(api): reject empty bodies" },
		{ hash: "d4e5f6a", subject: "feat!: drop Node 22" },
		{ hash: "b2c3d4e", subject: "chore: bump deps" },
	]);
	assert.equal(
		notes,
		[
			"## Breaking",
			"- drop Node 22 (d4e5f6a)",
			"",
			"## Features",
			"- add CSV export (a1b2c3d)",
			"",
			"## Fixes",
			"- reject empty bodies (c3d4e5f)",
		].join("\n"),
	);
});
