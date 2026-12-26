import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type TestContext, test } from "node:test";
import { save, warningsSince } from "./code.ts";

async function folder(t: TestContext): Promise<string> {
	const path = await mkdtemp(join(tmpdir(), "weather-"));
	t.after(() => rm(path, { recursive: true, force: true }));
	return path;
}

test("a warning from an hour ago is missing", async (t) => {
	const path = join(await folder(t), "warnings.json");
	const warnings = [{ at: new Date("2026-01-07T21:40:00Z"), text: "storm" }];
	const since = new Date("2026-01-06T22:40:00Z");
	assert.equal(warnings.filter((warning) => warning.at > since).length, 1, "in memory it is there");
	await save(path, warnings);
	assert.deepEqual(await warningsSince(path, since), []);
});
