// Gates 5 and 6: staged exercises. The tests of stage N, <x>.stageN.test.ts, run
// once the stages before it pass. The runner reports how much code each stage
// changed, next to the reference.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { compareFiles, describe } from "./diff.ts";
import { inRepo, isTest, nameOf, readOptional, readSources, STATE, solutionOf, tsFiles } from "./paths.ts";
import { writeState } from "./state.ts";
import { lines } from "./text.ts";

/** The stage a test file belongs to: N for x.stageN.test.ts, else 1. */
export function stageOf(file: string): number {
	const m = /\.stage(\d+)\.test\.ts$/.exec(file);
	return m === null ? 1 : Number(m[1]);
}

export const stageCount = (tests: string[]): number => Math.max(1, ...tests.map(stageOf));

/** The test files to run for stage n: every stage up to n. */
export const testsUpTo = (tests: string[], n: number): string[] => tests.filter((t) => stageOf(t) <= n);

const snapDir = (dir: string, n: number): string => join(STATE, "stages", ...nameOf(dir).split("/"), `stage${n}`);

async function snapshot(dir: string, n: number): Promise<Map<string, string>> {
	const have = await readSources(snapDir(dir, n));
	if (have.size > 0) return have;
	const now = await readSources(dir);
	for (const [f, text] of now) await writeState(text, "stages", ...nameOf(dir).split("/"), `stage${n}`, f);
	return now;
}

/** Whether stage n passed in an earlier run. */
export const hasPassed = async (dir: string, n: number): Promise<boolean> => (await readSources(snapDir(dir, n))).size > 0;

/** How many lines a stage's instructions may have to be printed again on every failed run. */
export const SHORT_NOTE = 15;

/** The instructions of stage n: the comment that starts "// Stage n", above the first test of its file. */
export function openingComment(text: string, n: number): string {
	const all = lines(text);
	const firstTest = all.findIndex((l) => /^(test|describe)\b/.test(l));
	const above = firstTest < 0 ? all : all.slice(0, firstTest);
	const start = above.findIndex((l) => new RegExp(`^// Stage ${n}\\b`).test(l));
	if (start < 0) return "";
	const length = above.slice(start).findIndex((l) => !l.startsWith("//"));
	return above
		.slice(start, length < 0 ? undefined : start + length)
		.map((l) => l.replace(/^\/\/ ?/, ""))
		.join("\n")
		.trim();
}

/**
 * What a learner reads above the failed tests of stage n: its instructions, or
 * where they are if they are long and the stage is not new.
 */
export async function shownNote(dir: string, tests: string[], n: number, opened: boolean): Promise<string> {
	if (n < 2) return "";
	for (const f of tests.filter((t) => stageOf(t) === n)) {
		const note = openingComment(await readFile(join(dir, f), "utf8"), n);
		if (note === "") continue;
		if (opened || lines(note).length <= SHORT_NOTE) return note;
		return `What stage ${n} asks for is in the opening comment of ${inRepo(join(dir, f))}.`;
	}
	return "";
}

/** The first stage that never passed, or the last one when all of them did. */
export async function reachedStage(dir: string, stages: number, passed = hasPassed): Promise<number> {
	let n = 1;
	while (n < stages && (await passed(dir, n))) n++;
	return n;
}

/**
 * What a learner reads above the failed tests of stage n. When work on a later
 * stage broke n, it says so and keeps the later task in sight.
 */
export async function failureNote(dir: string, tests: string[], n: number, reached: number, opened: boolean): Promise<string> {
	if (reached <= n) return shownNote(dir, tests, n, opened);
	return `Stage ${n} passed earlier and fails now. Earlier stages must keep passing.\nYou have reached stage ${reached}, and its task still stands:\n\n${await shownNote(dir, tests, reached, false)}`;
}

/**
 * What the comment "// Skipped on windows: <why>" in a test file says, for each
 * stage that skips itself on this system.
 */
export async function skippedStages(dir: string, tests: string[], platform: string = process.platform): Promise<string[]> {
	const start = `// Skipped on ${platform === "win32" ? "windows" : platform}: `;
	const out: string[] = [];
	for (const f of tests) {
		const all = lines(await readFile(join(dir, f), "utf8"));
		const from = all.findIndex((l) => l.startsWith(start));
		if (from < 0) continue;
		const length = all.slice(from).findIndex((l) => !l.startsWith("// "));
		const why = all.slice(from, length < 0 ? undefined : from + length).join("\n");
		out.push(`Stage ${stageOf(f)} was skipped, so nothing has tested it. ${why.slice(start.length).replace(/^\/\/ /gm, "")}`);
	}
	return out;
}

type Sources = Map<string, string>;

/**
 * Compares what stage n changed in the learner's code with what it changed in
 * the reference. Stage 1 gets no numbers: a learner may type before the first
 * run, so nobody saw the code they began with.
 */
export function costLine(n: number, before: Sources, after: Sources, refBefore: Sources, refAfter: Sources): string {
	if (n < 2) return "stage 1: no numbers, because it is the starting point. Each later stage is compared with the one before it.";
	let ref = "There is no reference to compare with.";
	if (refBefore.size > 0 && refAfter.size > 0) {
		// A file that the reference leaves out was not deleted, only not copied.
		const kept = new Map([...refBefore].filter(([f]) => refAfter.has(f)));
		ref = `The reference changed ${describe(compareFiles(kept, refAfter))}.`;
	}
	const mine = compareFiles(before, after);
	if (mine.files === 0) return `stage ${n}: your code passed it without a change. ${ref}`;
	return `stage ${n}: you changed ${describe(mine)}. ${ref}`;
}

const referenceDir = (dir: string, n: number): string => join(solutionOf(dir), "reference", `stage${n}`);

/**
 * Records that stage n passed, snapshotting the code the first time, and returns
 * the cost line. There is none when the learner's work is in a result.bundle.
 */
export async function stageCost(dir: string, n: number): Promise<string | undefined> {
	const after = await snapshot(dir, n);
	if ((await readOptional(join(dir, "result.bundle"))) !== undefined) return undefined;
	const before = n < 2 ? new Map<string, string>() : await snapshot(dir, n - 1);
	return costLine(n, before, after, await readSources(referenceDir(dir, n - 1)), await readSources(referenceDir(dir, n)));
}

/**
 * What keeps the runner from presenting the stages of an exercise: a stage
 * without instructions, or a reference that cannot be compared with the one
 * before it.
 */
export async function stageProblems(dir: string, solution = solutionOf(dir)): Promise<string[]> {
	const tests = (await tsFiles(dir)).filter(isTest);
	const stages = stageCount(tests);
	if (stages < 2) return [];
	const problems: string[] = [];
	const shipped = await readSources(dir);
	let prev: Sources = new Map();
	for (let n = 1; n <= stages; n++) {
		if (n > 1) {
			const file = tests.find((t) => stageOf(t) === n);
			if (file === undefined) problems.push(`there is no test file for stage ${n}`);
			else if ((await shownNote(dir, tests, n, true)) === "") {
				problems.push(
					`${file} has no opening comment that starts "// Stage ${n}": say there what stage ${n} asks for, the runner prints it when the stage opens`,
				);
			}
		}
		const cur = await readSources(join(solution, "reference", `stage${n}`));
		if (cur.size === 0) problems.push(`reference/stage${n} has no code, so the cost cannot be compared`);
		if (prev.size > 0 && cur.size > 0) {
			for (const f of prev.keys()) {
				if (!cur.has(f)) problems.push(`reference/stage${n} lacks ${f}, which reference/stage${n - 1} has`);
			}
			for (const f of cur.keys()) {
				if (shipped.has(f) && !prev.has(f)) {
					problems.push(`reference/stage${n - 1} lacks ${f}, which the exercise ships and reference/stage${n} has`);
				}
			}
		}
		prev = cur;
	}
	return problems;
}
