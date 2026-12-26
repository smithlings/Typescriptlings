import assert from "node:assert/strict";
import { test } from "node:test";
import { changelog } from "./changelog.ts";

const log = [
	{ hash: "a1b2c3d", subject: "feat: add CSV export" },
	{ hash: "b2c3d4e", subject: "chore: bump deps" },
	{ hash: "c3d4e5f", subject: "fix(api): reject empty bodies" },
	{ hash: "d4e5f6a", subject: "feat!: drop Node 22" },
	{ hash: "e5f6a7b", subject: "fix: round totals once" },
	{ hash: "f6a7b8c", subject: "feat(cli): add --json" },
	{ hash: "a7b8c9d", subject: "Merge branch 'main'" },
];

test("subjects are sorted into sections", () => {
	assert.equal(
		changelog(log),
		[
			"## Breaking",
			"- drop Node 22",
			"",
			"## Features",
			"- add CSV export",
			"- add --json",
			"",
			"## Fixes",
			"- reject empty bodies",
			"- round totals once",
		].join("\n"),
	);
});

test("empty sections are left out", () => {
	assert.equal(changelog([{ hash: "a1b2c3d", subject: "fix(db): close the pool" }]), "## Fixes\n- close the pool");
	assert.equal(changelog([{ hash: "a1b2c3d", subject: "docs: typo" }]), "");
});
