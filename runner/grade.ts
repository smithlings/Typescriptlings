import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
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

/**
 * Reports whether file, which must import nothing, still type-checks after the
 * first match of from is replaced. For exercises where the point is that a
 * later mistake in the learner's own file is a compile error.
 */
export async function compilesWith(dir: string, file: string, from: RegExp, to: string): Promise<boolean> {
	const source = await readFile(join(dir, file), "utf8");
	const changed = source.replace(from, to);
	assert.notEqual(changed, source, `${file} no longer contains ${from}, which this test changes to try it out`);
	const tmp = await mkdtemp(join(tmpdir(), "typescriptlings-types-"));
	try {
		await writeFile(join(tmp, file), changed);
		const tsc = join(fileURLToPath(import.meta.resolve("typescript/package.json")), "..", "bin", "tsc");
		return await run(process.execPath, [tsc, "--noEmit", "--strict", "--target", "esnext", "--module", "nodenext", file], {
			cwd: tmp,
		}).then(
			() => true,
			() => false,
		);
	} finally {
		await rm(tmp, { recursive: true, force: true });
	}
}
