import assert from "node:assert/strict";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { runChecks } from "./checks.ts";

const node = (name: string, code: string) => ({ name, command: process.execPath, args: ["-e", code] });

test("each check's output is collected", async () => {
	const out = await runChecks(
		[node("types", "console.log('ok')"), node("lint", "console.log(' 0 problems ')")],
		new AbortController().signal,
	);
	assert.deepEqual(out, ["types: ok", "lint: 0 problems"]);
});

test("an abort stops the running check and starts no other", async () => {
	const dir = mkdtempSync(join(tmpdir(), "checks-"));
	const marker = join(dir, "lint-ran");
	try {
		const controller = new AbortController();
		setTimeout(() => controller.abort(new Error("hook timed out")), 200);
		const started = performance.now();
		await assert.rejects(
			runChecks(
				[node("types", "setTimeout(() => {}, 3000)"), node("lint", `require("node:fs").writeFileSync(${JSON.stringify(marker)}, "")`)],
				controller.signal,
			),
			"runChecks finished normally after the abort, want it to reject",
		);
		const ms = performance.now() - started;
		assert.ok(ms < 1500, `runChecks took ${Math.round(ms)} ms after an abort at 200 ms: the 3-second check ran to the end`);
		assert.ok(!existsSync(marker), "the lint check started after the abort");
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});
