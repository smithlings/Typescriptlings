import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type TestContext, test } from "node:test";
import { constants } from "node:buffer";
import { performance } from "node:perf_hooks";
import { newestLine } from "./code.ts";

async function folder(t: TestContext): Promise<string> {
	const path = await mkdtemp(join(tmpdir(), "weather-"));
	t.after(() => rm(path, { recursive: true, force: true }));
	return path;
}

test("the answer is right, and the process stands still for it", async (t) => {
	const path = join(await folder(t), "2026.csv");
	const line = "Harbour,2026-01-07T10:00Z,4.1\n";
	await writeFile(path, line.repeat((20 * 1024 * 1024) / line.length));
	const before = performance.eventLoopUtilization();
	const start = performance.now();
	assert.equal(await newestLine(path), line.trim());
	const { active } = performance.eventLoopUtilization(before);
	t.diagnostic(`20 MB: ${Math.round(performance.now() - start)} ms, busy for ${Math.round(active)} ms`);
	assert.ok(active > 5);
});

test("a year does not fit into one string", () => {
	const days = constants.MAX_STRING_LENGTH / 5_000_000;
	assert.ok(days > 100 && days < 115, `${days}`);
});
