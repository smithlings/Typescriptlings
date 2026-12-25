import { execFile } from "node:child_process";
import { readdir, rm, writeFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { promisify, stripVTControlCharacters, styleText } from "node:util";
import { judge } from "./choose.ts";
import { judgeDocument, type Mode } from "./documents.ts";
import { currentPack, missingIn } from "./pack.ts";
import {
	BRIEF,
	DOCUMENTS,
	documentOf,
	dropNested,
	hasMarker,
	isTest,
	NOT_SOURCE,
	nameOf,
	REPO,
	ROOT,
	readOptional,
	solutionOf,
	tsFiles,
} from "./paths.ts";
import { readPrediction } from "./predict.ts";
import { failureNote, hasPassed, reachedStage, shownNote, skippedStages, stageCost, stageCount, stageOf, testsUpTo } from "./stages.ts";
import { progress, STILL_MANY, sayIfSlow, TSC } from "./start.ts";
import { scratch } from "./state.ts";
import { lines } from "./text.ts";

export { MARKER, nameOf } from "./paths.ts";

const run = promisify(execFile);

export interface Result {
	dir: string;
	/**
	 * Which step failed, or undefined when every gate passed: "predict" means
	 * PREDICT.md is unanswered (nothing ran), "choose" that the tests pass but
	 * CHOOSE.md is unanswered, "judge" that a document exercise is unfinished,
	 * "missing" that a pack lacks what output says, so nothing was tested.
	 */
	failed: "predict" | "missing" | "types" | "tests" | "choose" | "judge" | undefined;
	/** The marker is still in one of the exercise's files. */
	pending: boolean;
	output: string;
	/** The stage being worked on, and how many there are (1 for most). */
	stage: number;
	stages: number;
	/** What to read above the failure, see failureNote. */
	stageNote?: string;
	/** The first answered PREDICT.md, to show next to the result. */
	prediction?: string;
	/** Lines to print under the result: stage costs, the CHOOSE reveal, RECALL.md. */
	notes: string[];
	/** This run finished a document exercise, so its report has not been read yet. */
	justFinished?: boolean;
	/** The learner's own Next time lines are all that is left. */
	answered?: boolean;
	/** How far a document exercise is, for list. */
	progress?: string;
}

export interface Options {
	/** Save predictions, choices and stage snapshots in .typescriptlings/ (learner runs). */
	record?: boolean;
	/** Act as if PREDICT.md and CHOOSE.md were answered (to test the idea itself). */
	assumeAnswered?: boolean;
	/** Whose answers count in a document exercise; "alone" when left out. */
	documents?: Mode;
}

export const isDone = (r: Result): boolean => r.failed === undefined && !r.pending;

/** Every directory under tree that holds a *.test.ts file or an exercise document, in order. */
export async function exercises(tree: string): Promise<string[]> {
	const entries = await readdir(join(ROOT, tree), { recursive: true, withFileTypes: true });
	const documents: readonly string[] = DOCUMENTS;
	const dirs = new Set<string>();
	for (const e of entries) {
		if (
			e.isFile() &&
			(isTest(e.name) || documents.includes(e.name)) &&
			!relative(ROOT, e.parentPath)
				.split(sep)
				.some((p) => NOT_SOURCE.has(p))
		) {
			dirs.add(e.parentPath);
		}
	}
	// A learner who builds a program inside an exercise may write tests for it.
	return dropNested([...dirs].sort());
}

/**
 * exercises(tree), or those of one chapter or name. A name that fits nothing
 * is an error, so that a typo does not look like a pass; a chapter that has no
 * exercises yet is not.
 */
export async function exercisesIn(tree: string, only?: string): Promise<string[]> {
	const dirs = (await exercises(tree)).filter((d) => only === undefined || nameOf(d) === only || nameOf(d).startsWith(`${only}/`));
	if (dirs.length === 0 && !(only !== undefined && (await readdir(join(ROOT, tree))).includes(only)))
		throw new Error(`no exercise in ${only ?? tree}`);
	return dirs;
}

// tsconfig globs are written with forward slashes; on Windows join() gives backslashes.
const posix = (p: string): string => p.replaceAll(sep, "/");

// Not the solution itself: verify judgement, verify wrong and verify sound check it by themselves.
const NOT_THE_EXERCISE = ["compare", "reference", "wrong", "testdata/proof", "testdata/sound", "testdata/before", "testdata/after"];

/** Whether stdout shows colours: a terminal does, unless NO_COLOR is set. */
const coloured = (): boolean => styleText("red", "x") !== "x";

/** Type-checks every .ts file under dir but those in leftOut; undefined when there are no errors. */
export async function typecheck(dir: string, leftOut: readonly string[] = []): Promise<string | undefined> {
	const tmp = await scratch("types");
	try {
		const config = join(tmp, "tsconfig.json");
		await writeFile(
			config,
			JSON.stringify({
				extends: posix(join(ROOT, "tsconfig.json")),
				include: [posix(join(dir, "**", "*.ts"))],
				exclude: [...NOT_THE_EXERCISE, ...leftOut].map((d) => posix(join(dir, d))),
			}),
		);
		await run(process.execPath, [TSC, "-p", config, "--pretty"], { cwd: REPO });
		return undefined;
	} catch (err) {
		// Without --pretty, tsc leaves out the line of code as well.
		return coloured() ? outputOf(err) : stripVTControlCharacters(outputOf(err));
	} finally {
		await rm(tmp, { recursive: true, force: true });
	}
}

/**
 * The folders that a learner made in an exercise without code. The brief says
 * that nobody looks at the code there, and it may have a node_modules.
 */
async function ownFolders(dir: string): Promise<string[]> {
	if ((await readOptional(join(dir, BRIEF))) === undefined) return [];
	const entries = await readdir(dir, { withFileTypes: true });
	return entries.filter((e) => e.isDirectory() && e.name !== "testdata").map((e) => e.name);
}

/**
 * How long the tests of one exercise may run before they are stopped.
 * TYPESCRIPTLINGS_TIMEOUT, in seconds, overrides it.
 */
export function testTimeout(value = process.env.TYPESCRIPTLINGS_TIMEOUT): number {
	const seconds = Number(value);
	return Number.isFinite(seconds) && seconds > 0 ? Math.ceil(seconds * 1000) : 60_000;
}

/**
 * Runs node --test on the given files in dir, with any extra flags; undefined
 * when they pass. node's own limit names the test that hangs but cannot stop
 * a busy loop, so the process is stopped a little later.
 */
export async function test(dir: string, tests: string[], flags: string[] = [], ms = testTimeout()): Promise<string | undefined> {
	const { NODE_TEST_CONTEXT: _, ...env } = process.env;
	try {
		await run(process.execPath, ["--test", "--test-reporter=spec", `--test-timeout=${ms}`, ...flags, ...tests], {
			cwd: dir,
			env,
			timeout: ms + 2000,
		});
		return undefined;
	} catch (err) {
		const out = outputOf(err);
		const stopped = err !== null && typeof err === "object" && "killed" in err && err.killed === true;
		if (!stopped && !out.includes(`test timed out after ${ms}ms`)) return out;
		// A test that only waits is named by node. A busy loop has to be looked for.
		return timeoutReport(out, ms, hungTest(out, ms) === undefined ? await whereItHangs(dir, tests) : undefined);
	}
}

/** The test that ran for as long as it may. */
const hungTest = (out: string, ms: number): string | undefined =>
	[...out.matchAll(/^\s*✖ (.+) \(([\d.]+)ms\)$/gm)].find(([, name = "", took]) => Number(took) >= ms && !name.endsWith(".test.ts"))?.[1];

/** The place in the learner's code, such as sum.ts:12, where the tests are after some seconds, or undefined. */
async function whereItHangs(dir: string, tests: string[]): Promise<string | undefined> {
	const { NODE_TEST_CONTEXT: _, ...env } = process.env;
	for (const t of tests) {
		const args = ["--import", pathToFileURL(join(import.meta.dirname, "where.ts")).href, join(dir, t)];
		const said = await run(process.execPath, args, { cwd: dir, env, timeout: 10_000 }).then(
			() => "",
			(err: unknown) => outputOf(err),
		);
		const place = /^at (\S+:\d+)$/m.exec(said)?.[1];
		if (place !== undefined) return place;
	}
	return undefined;
}

/**
 * What the tests said before node stopped them, and then our explanation, so that it is the last
 * thing on the screen. What node says about a stopped test goes: it looks like an error of its own.
 */
export function timeoutReport(out: string, ms: number, place?: string): string {
	const [list = "", details = ""] = out.split(/^✖ failing tests:\n/m);
	const said = list
		.replace(/^Interrupted while running:\n\n(?:⚠ .*\n)+/gm, "")
		.replace(/^ℹ (?:tests|suites|pass|fail|cancelled|skipped|todo|duration_ms) [\d.]+\n?/gm, "")
		.trim();
	const others = details
		.split(/^(?=test at )/m)
		.filter((part) => part.startsWith("test at ") && !/^ {2}'(?:test timed out|Promise resolution)/m.test(part));
	const hung = hungTest(out, ms);
	const lines = [`The tests did not finish within ${ms / 1000} s and were stopped.`];
	if (hung !== undefined) lines.push(`This one was running: ${hung}.`);
	if (place !== undefined) lines.push(`Your code was at ${place}.`);
	lines.push("Look for a loop or a promise that never ends.");
	lines.push("If the computer is only slow, set TYPESCRIPTLINGS_TIMEOUT to a number of seconds, for example to 300.");
	return [said, ...others.slice(0, 2).map((part) => part.trim()), lines.join("\n")].filter((part) => part !== "").join("\n\n");
}

/**
 * node's test output without its stack frames and the dump of each error, which
 * repeats the message. Other lines with ℹ stay: node reports there what went
 * wrong after a test had ended.
 */
export function tidy(out: string): string {
	const dumps = / \{\n( *) {2}generatedMessage: [\s\S]*?\n\1\}(?=\n|$)/g;
	return lines(out.replace(dumps, (dump: string, indent: string, at: number) => caught(dump, indent, out.slice(0, at))))
		.filter((l) => !/^[ +-]*at (.* \()?node:/.test(l) && !/^ℹ (suites \d+|(cancelled|skipped|todo) 0|duration_ms [\d.]+)$/.test(l))
		.join("\n")
		.replace(/^(\s*[✔✖] .*) \([\d.]+ms\)$/gm, "$1")
		.trimEnd();
}

/**
 * The error that throws or rejects got instead of the expected one, when the
 * message above the dump does not say it. { name: "RangeError" }, for one, only
 * compares the names.
 */
function caught(dump: string, indent: string, before: string): string {
	const [, error, stack = ""] = /\n *actual: (.+)((?:\n +at .*)*)/.exec(dump) ?? [];
	if (error === undefined || !/\n *operator: '(throws|rejects)'/.test(dump)) return "";
	const failure = before.slice(before.lastIndexOf("\ntest at "));
	if (failure.includes(error.replace(/^\w+: /, ""))) return "";
	const place = lines(stack).find((l) => l.includes("at ") && !l.includes("node:"));
	return `\n${indent}The error it got: ${error}${place === undefined ? "" : `\n${indent}    ${place.trim()}`}`;
}

/**
 * The tidy output with only the first failures in full. The names of all of
 * them are in the list at its top, and everything tells how to see the rest.
 */
export function firstFailures(out: string, everything: string, max = 2): string {
	const [list, details] = out.split(/^✖ failing tests:\n/m);
	if (list === undefined || details === undefined) return out;
	const failures = details.split(/^(?=test at )/m).filter((part) => part.startsWith("test at "));
	const more = failures.length - max;
	if (more <= 0) return out;
	const rest = `${more} more ${more === 1 ? "test" : "tests"} failed, named in the list at the top. To see everything:\n${everything}`;
	return `${list}✖ the first ${max} failures:\n\n${failures.slice(0, max).join("")}${rest}`;
}

function outputOf(err: unknown): string {
	if (err !== null && typeof err === "object" && "stdout" in err && "stderr" in err) {
		return `${String(err.stdout)}${String(err.stderr)}`.trim();
	}
	throw err;
}

async function checkDocument(dir: string, mode: Mode): Promise<Result> {
	const j = await judgeDocument(dir, mode);
	// A solution shows the right answers, so there a miss is a mistake even with its Next time line.
	const done = j.done && !(mode === "alone" && j.missed.length > 0);
	return {
		dir,
		failed: done ? undefined : "judge",
		pending: false,
		output: "",
		stage: 1,
		stages: 1,
		notes: [j.report],
		justFinished: j.justFinished,
		answered: j.answered,
		progress: j.progress,
	};
}

/**
 * What list says of an exercise that still has its marker, without a type check or a test: such an
 * exercise is not done, whatever its tests say. undefined when it has none, or is a document.
 */
export async function unfinished(dir: string): Promise<Result | undefined> {
	if ((await documentOf(dir)) !== undefined || !(await hasMarker(dir))) return undefined;
	const stages = stageCount((await tsFiles(dir)).filter(isTest));
	const r: Result = { dir, failed: undefined, pending: true, output: "", stage: 1, stages, notes: [] };
	if (((await readPrediction(dir, true))?.open.length ?? 0) > 0) return { ...r, failed: "predict" };
	const missing = await currentPack()?.missing();
	if (missing !== undefined) return { ...r, failed: "missing", output: missing };
	return { ...r, stage: await reachedStage(dir, stages) };
}

export async function check(dir: string, opts: Options = {}): Promise<Result> {
	if ((await documentOf(dir)) !== undefined) return checkDocument(dir, opts.documents ?? "alone");
	const files = await tsFiles(dir);
	const pending = await hasMarker(dir);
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

	const missing = await currentPack()?.missing();
	if (missing !== undefined) return { ...r, failed: "missing", output: missing };

	const staged = opts.record === true && stages > 1;
	let opened = false; // the stage before n passes for the first time in this run
	// The tests of a stage the learner has not reached may use what they have not
	// written yet, so they are type-checked only when that stage opens.
	const own = await ownFolders(dir);
	const typeErrors = async (n: number): Promise<Result | undefined> => {
		const output = await typecheck(dir, [...tests.filter((t) => stageOf(t) > n), ...own]);
		if (output === undefined) return undefined;
		return { ...r, stage: n, failed: "types", output, stageNote: await shownNote(dir, tests, n, opened) };
	};
	const start = staged ? await reachedStage(dir, stages) : 1;
	const failed = await typeErrors(start);
	if (failed !== undefined) return failed;

	for (let n = 1; n <= stages; n++) {
		if (n > start) {
			const failed = await typeErrors(n);
			if (failed !== undefined) return failed;
		}
		r.stage = n;
		const out = await test(dir, testsUpTo(tests, n));
		if (out !== undefined) {
			// The server may have stopped in the middle, and then a test fails for that reason.
			const missing = missingIn(out) ?? (await currentPack()?.missing());
			if (missing !== undefined) return { ...r, failed: "missing", output: missing };
			const reached = staged ? await reachedStage(dir, stages) : n;
			return {
				...r,
				failed: "tests",
				output: currentPack()?.tidy?.(tidy(out)) ?? tidy(out),
				stageNote: await failureNote(dir, tests, n, reached, opened),
			};
		}
		if (!staged) continue;
		opened = !(await hasPassed(dir, n));
		const cost = await stageCost(dir, n);
		if (cost !== undefined) r.notes.push(cost);
	}

	if (!opts.assumeAnswered) {
		const j = await judge(dir, opts.record ?? false);
		if (j !== undefined) {
			if (j.report !== "") r.notes.push(j.report);
			if (!j.ready) return { ...r, failed: "choose" };
		}
	}
	if (opts.record) {
		r.notes.push(...(await skippedStages(dir, tests)));
		const recall = await readOptional(join(solutionOf(dir), "RECALL.md"));
		if (recall !== undefined) r.notes.push(`Which idea this was:\n\n${recall.trimEnd()}`);
	}
	return r;
}

/**
 * Checks every directory, four at a time, and returns the results in order. After stop
 * there are only those that were ready before: Ctrl+C also ends the tests that run, and
 * they would look like failures.
 */
export async function checkAll(dirs: string[], opts: Options = {}, stop?: AbortSignal): Promise<Result[]> {
	const results = new Map<number, Result>();
	const { promise: stopped, resolve: onStop } = Promise.withResolvers<void>();
	stop?.addEventListener("abort", () => onStop(), { once: true });
	const over = (): boolean => stop?.aborted === true;
	const line = progress(dirs.length, "Checked");
	line.at(0);
	let next = 0;
	const worker = async (): Promise<void> => {
		while (next < dirs.length && !over()) {
			const i = next++;
			const r = await check(dirs[i]!, opts);
			if (over()) return;
			results.set(i, r);
			line.at(results.size);
		}
	};
	const all = Promise.all(Array.from({ length: 4 }, worker));
	const work = async (): Promise<unknown> => Promise.race([all, stopped]);
	try {
		await (line.visible ? work() : sayIfSlow(work, STILL_MANY));
	} finally {
		line.end();
	}
	return [...results].sort(([a], [b]) => a - b).map(([, r]) => r);
}
