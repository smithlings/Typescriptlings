import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type TestContext, test } from "node:test";
import { publish } from "./code.ts";

async function folder(t: TestContext): Promise<string> {
	const path = await mkdtemp(join(tmpdir(), "weather-"));
	t.after(() => rm(path, { recursive: true, force: true }));
	return path;
}

test("on one file system the new forecast is there", async (t) => {
	const target = join(await folder(t), "forecast.json");
	await publish(target, "rain");
	await publish(target, "sun");
	assert.equal(await readFile(target, "utf8"), "sun");
});

test("on another file system it fails", async (t) => {
	const memory = await stat("/dev/shm").catch(() => undefined);
	if (memory === undefined || memory.dev === (await stat(tmpdir())).dev) return t.skip("this machine has no second file system");
	const path = await mkdtemp("/dev/shm/weather-");
	t.after(() => rm(path, { recursive: true, force: true }));
	await assert.rejects(publish(join(path, "forecast.json"), "rain"), { code: "EXDEV" });
});
