import assert from "node:assert/strict";
import { test } from "node:test";
import { versionLine } from "./version.ts";

test("the version line comes from package.json", () => {
	assert.equal(versionLine(), "release-notes 2.4.1 (needs node >=26)");
});
