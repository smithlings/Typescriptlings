import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cp, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type TestContext, test } from "node:test";
import { config } from "#config";
import { listenAddress } from "./server.ts";

/** Runs node main.ts in a copy of this folder with the given settings.json, or without one. */
async function start(t: TestContext, settings?: string): Promise<{ status: number | null; stdout: string; stderr: string }> {
	const app = await mkdtemp(join(tmpdir(), "typescriptlings-start-"));
	t.after(() => rm(app, { recursive: true, force: true }));
	for (const f of ["package.json", "config.ts", "server.ts", "main.ts"]) await cp(join(import.meta.dirname, f), join(app, f));
	if (settings !== undefined) await writeFile(join(app, "settings.json"), settings);
	const { NODE_TEST_CONTEXT: _, ...env } = process.env;
	return spawnSync(process.execPath, ["main.ts"], { cwd: app, env, encoding: "utf8" });
}

test("the config is loaded before anything imports it", () => {
	assert.equal(config.port, 8080);
});

test("the listen address comes from the config", () => {
	assert.equal(listenAddress(), "http://127.0.0.1:8080");
});

test("a good start prints the address and exits 0", async (t) => {
	const r = await start(t, '{ "host": "0.0.0.0", "port": 9000 }');
	assert.equal(r.stdout, "listening on http://0.0.0.0:9000\n", r.stderr);
	assert.equal(r.status, 0);
});

for (const [what, settings, reason] of [
	["a missing settings.json", undefined, /ENOENT/],
	["a port that is text", '{ "host": "0.0.0.0", "port": "9000" }', /port must be a whole number/],
] as const) {
	test(`${what} exits 1 and says why`, async (t) => {
		const r = await start(t, settings);
		assert.equal(r.status, 1, `with ${what} main.ts exited ${r.status}; whoever started it takes 0 for a normal end`);
		assert.match(r.stderr, reason, `with ${what} stderr does not say what is wrong. It says: ${JSON.stringify(r.stderr)}`);
		assert.equal(r.stdout, "", "a program that did not start wrote to stdout");
	});
}
