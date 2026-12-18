import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);
// A file URL, not a path: --import reads C:\... on Windows as a URL with scheme c:.
const REDIRECT = pathToFileURL(join(import.meta.dirname, "redirect.ts")).href;

/**
 * Runs the learner's test file once against each file in dir/mutants/. Each
 * mutant is a broken copy of target, so a good test file fails on every one.
 * The mutant's first line is a comment naming the bug it plants.
 */
export async function assertCatchesMutants(dir: string, testFile: string, target: string): Promise<void> {
	const mutants = (await readdir(join(dir, "mutants"))).filter((f) => f.endsWith(".ts")).sort();
	assert.ok(mutants.length > 0, "no mutants to grade against");
	// The grader itself runs under node --test, which marks its children with
	// NODE_TEST_CONTEXT. A nested run that inherits it reports to the outer
	// runner instead of exiting non-zero on failure, so drop it.
	const { NODE_TEST_CONTEXT: _, ...inherited } = process.env;
	for (const m of mutants) {
		const env = { ...inherited, TYPESCRIPTLINGS_TARGET: join(dir, target), TYPESCRIPTLINGS_MUTANT: join(dir, "mutants", m) };
		const passed = await run(process.execPath, ["--import", REDIRECT, "--test", join(dir, testFile)], { env }).then(
			() => true,
			() => false,
		);
		const bug = (await readFile(join(dir, "mutants", m), "utf8")).split("\n")[0]!.replace(/^\/\/\s*/, "");
		assert.ok(!passed, `your tests in ${testFile} still pass when ${target} has this bug: ${bug}`);
	}
}
