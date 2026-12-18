import { execFile } from "node:child_process";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import { promisify } from "node:util";
import { judge } from "./choose.ts";
import { isTest, MARKER, ROOT, readOptional, solutionOf, tsFiles } from "./paths.ts";
import { readPrediction } from "./predict.ts";
import { stageCost, stageCount, startSnapshot, testsUpTo } from "./stages.ts";

export { MARKER, nameOf, ROOT } from "./paths.ts";

const run = promisify(execFile);

const TSC = join(ROOT, "node_modules", "typescript", "bin", "tsc");
export const CACHE = join(ROOT, "node_modules", ".cache", "typescriptlings");

export interface Result {
	dir: string;
	/**
	 * Which step failed, or undefined when every gate passed: "predict" means
	 * PREDICT.md is unanswered (nothing ran), "choose" that the tests pass but
	 * CHOOSE.md is unanswered.
	 */
	failed: "predict" | "types" | "tests" | "choose" | undefined;
	/** The marker is still in one of the exercise's files. */
	pending: boolean;
	output: string;
	/** The stage being worked on, and how many there are (1 for most). */
	stage: number;
	stages: number;
	/** The first answered PREDICT.md, to show next to the result. */
	prediction?: string;
	/** Lines to print under the result: stage costs, the CHOOSE reveal, RECALL.md. */
	notes: string[];
}

export interface Options {
	/** Save predictions, choices and stage snapshots in .typescriptlings/ (learner runs). */
	record?: boolean;
	/** Act as if PREDICT.md and CHOOSE.md were answered (to test the idea itself). */
	assumeAnswered?: boolean;
}

export const isDone = (r: Result): boolean => r.failed === undefined && !r.pending;

/** Every directory under tree that holds a *.test.ts file, in order. */
export async function exercises(tree: string): Promise<string[]> {
	const entries = await readdir(join(ROOT, tree), { recursive: true, withFileTypes: true });
	const skip = new Set(["mutants", "compare", "reference", "testdata"]);
	const dirs = new Set<string>();
	for (const e of entries) {
		if (
			e.isFile() &&
			isTest(e.name) &&
			!relative(ROOT, e.parentPath)
				.split(sep)
				.some((p) => skip.has(p))
		) {
			dirs.add(e.parentPath);
		}
	}
	return [...dirs].sort();
}

// tsconfig globs are written with forward slashes; on Windows join() gives backslashes.
const posix = (p: string): string => p.replaceAll(sep, "/");

async function typecheck(dir: string): Promise<string | undefined> {
	await mkdir(CACHE, { recursive: true });
	const config = join(CACHE, `${relative(ROOT, dir).replaceAll(sep, "__")}.json`);
	await writeFile(
		config,
		JSON.stringify({
			extends: posix(join(ROOT, "tsconfig.json")),
			include: [posix(join(dir, "**", "*.ts"))],
			exclude: ["compare", "reference"].map((d) => posix(join(dir, d))),
		}),
	);
	try {
		await run(process.execPath, [TSC, "-p", config, "--pretty"], { cwd: ROOT });
		return undefined;
	} catch (err) {
		return outputOf(err);
	}
}

/** Runs node --test on the given files in dir; undefined when they pass. */
export async function test(dir: string, tests: string[]): Promise<string | undefined> {
	const { NODE_TEST_CONTEXT: _, ...env } = process.env;
	try {
		await run(process.execPath, ["--test", "--test-reporter=spec", ...tests], { cwd: dir, env });
		return undefined;
	} catch (err) {
		return outputOf(err);
	}
}

function outputOf(err: unknown): string {
	if (err !== null && typeof err === "object" && "stdout" in err && "stderr" in err) {
		return `${String(err.stdout)}${String(err.stderr)}`.trim();
	}
	throw err;
}

export async function check(dir: string, opts: Options = {}): Promise<Result> {
	const files = await tsFiles(dir);
	const texts = await Promise.all(files.map((f) => readFile(join(dir, f), "utf8")));
	const pending = texts.some((t) => t.includes(MARKER));
	const tests = files.filter(isTest);
	const stages = stageCount(tests);
	const r: Result = { dir, failed: undefined, pending, output: "", stage: 1, stages, notes: [] };

	if (!opts.assumeAnswered) {
		const p = await readPrediction(dir, opts.record ?? false);
		if (p?.kept !== undefined) r.prediction = p.kept;
		if (p !== undefined && p.open.length > 0) {
			r.failed = "predict";
			r.output = `Answer every question in PREDICT.md first:\n${p.open.map((q) => `  - ${q}`).join("\n")}`;
			return r;
		}
	}

	const typeErrors = await typecheck(dir);
	if (typeErrors !== undefined) return { ...r, failed: "types", output: typeErrors };

	const staged = opts.record === true && stages > 1;
	if (staged) await startSnapshot(dir);
	for (let n = 1; n <= stages; n++) {
		r.stage = n;
		const out = await test(dir, testsUpTo(tests, n));
		if (out !== undefined) return { ...r, failed: "tests", output: out };
		if (staged) r.notes.push(await stageCost(dir, n));
	}

	if (!opts.assumeAnswered) {
		const j = await judge(dir, opts.record ?? false);
		if (j !== undefined) {
			if (j.report !== "") r.notes.push(j.report);
			if (!j.ready) return { ...r, failed: "choose" };
		}
	}
	if (opts.record) {
		const recall = await readOptional(join(solutionOf(dir), "RECALL.md"));
		if (recall !== undefined) r.notes.push(`Which idea this was:\n\n${recall.trimEnd()}`);
	}
	return r;
}

/** Checks every directory, a few at a time, and returns the results in order. */
export async function checkAll(dirs: string[], opts: Options = {}, limit = 4): Promise<Result[]> {
	const results: Result[] = new Array(dirs.length);
	let next = 0;
	const worker = async (): Promise<void> => {
		while (next < dirs.length) {
			const i = next++;
			results[i] = await check(dirs[i]!, opts);
		}
	};
	await Promise.all(Array.from({ length: limit }, worker));
	return results;
}
