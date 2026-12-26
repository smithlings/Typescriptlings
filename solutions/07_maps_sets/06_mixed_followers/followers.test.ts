import assert from "node:assert/strict";
import { test } from "node:test";
import { audience } from "./followers.ts";

test("muted users are left out and the rest are grouped by channel", () => {
	const groups = audience(
		new Set(["ada", "grace", "linus", "ken"]),
		new Set(["linus"]),
		new Map([
			["grace", "email"],
			["ken", "none"],
		] as const),
	);
	assert.deepEqual(groups.get("push"), ["ada"], "users with no setting default to push");
	assert.deepEqual(groups.get("email"), ["grace"]);
	assert.deepEqual(groups.get("none"), ["ken"]);
	assert.equal([...groups.values()].flat().includes("linus"), false, "linus muted the author");
});
