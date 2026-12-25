// The content checks behind `verify hints|done|headers|compare|stages`. Each prints
// one line per problem and returns whether there were none.
import { copyFile, cp, readdir, rm, stat } from "node:fs/promises";
import { join } from "node:path";
import { styleText } from "node:util";
import { check, exercisesIn, test } from "./check.ts";
import { doneProblems, headerProblems } from "./done.ts";
import { hintProblems } from "./hints.ts";
import { documentOf, isTest, nameOf, readOptional, solutionOf, tsFiles } from "./paths.ts";
import { stageCount, stageProblems } from "./stages.ts";
import { STILL_MANY, sayIfSlow } from "./start.ts";
import { scratch } from "./state.ts";
import { inCopy } from "./wrong.ts";

type Checker = (dir: string) => Promise<string[]>;

const exists = (path: string): Promise<boolean> =>
	stat(path).then(
		() => true,
		() => false,
	);

/** Copies the non-test sources of src and the given test files into a temp dir and runs the tests. */
async function testWith(src: string, tests: string[]): Promise<string | undefined> {
	const tmp = await scratch("compare");
	try {
		for (const f of await tsFiles(src)) if (!isTest(f)) await copyFile(join(src, f), join(tmp, f));
		for (const t of tests) await copyFile(t, join(tmp, t.split(/[\\/]/).at(-1)!));
		return await test(
			tmp,
			tests.map((t) => t.split(/[\\/]/).at(-1)!),
		);
	} finally {
		await rm(tmp, { recursive: true, force: true });
	}
}

const testsIn = async (dir: string): Promise<string[]> => (await tsFiles(dir)).filter(isTest).map((f) => join(dir, f));

async function compareProblems(dir: string): Promise<string[]> {
	const cmp = join(solutionOf(dir), "compare");
	if (!(await exists(cmp))) return [];
	const problems: string[] = [];
	if (!(await exists(join(dir, "CHOOSE.md")))) problems.push("has compare/ but no CHOOSE.md");
	for (const f of ["change.md", "reasoning.md"]) if (!(await exists(join(cmp, f)))) problems.push(`no compare/${f}`);
	const own = await testsIn(dir);
	const change = await testsIn(join(cmp, "testdata"));
	if (change.length === 0) problems.push("no compare/testdata/*.test.ts");
	const runs: [string, string[], string][] = [
		["a", own, "the exercise's tests"],
		["b", own, "the exercise's tests"],
		["a_changed", change, "the change's tests"],
		["b_changed", change, "the change's tests"],
	];
	for (const [d, tests, what] of runs) {
		if (tests.length === 0) continue;
		if (!(await exists(join(cmp, d)))) {
			problems.push(`no compare/${d}/`);
			continue;
		}
		const out = await testWith(join(cmp, d), tests);
		if (out !== undefined) problems.push(`compare/${d} fails ${what}:\n${out.split(/\r?\n/).slice(0, 8).join("\n")}`);
	}
	return problems;
}

/**
 * The files that a learner has to add and that are not code, such as an ANSWER:
 * only the solution has them. One that a reference holds is left out, because
 * then the references say when it is there.
 */
async function madeByLearner(dir: string, solution: string, stages: number): Promise<string[]> {
	const known = new Set(["HINTS.md", ...(await readdir(dir))]);
	for (let n = 1; n <= stages; n++) for (const f of await readdir(join(solution, "reference", `stage${n}`))) known.add(f);
	const entries = await readdir(solution, { withFileTypes: true });
	return entries.filter((e) => e.isFile() && !e.name.endsWith(".ts") && !known.has(e.name)).map((e) => e.name);
}

/**
 * Goes through the stages as a learner does: puts the reference of each stage
 * into one copy of the exercise in turn and runs it. Every reference has to
 * pass its own stage and the ones before it, so that the next stage opens.
 */
export async function stageRuns(dir: string, solution = solutionOf(dir)): Promise<string[]> {
	const stages = stageCount((await tsFiles(dir)).filter(isTest));
	if (stages < 2) return [];
	return inCopy(dir, async (copy) => {
		const problems: string[] = [];
		for (const f of await madeByLearner(dir, solution, stages)) await cp(join(solution, f), join(copy, f));
		for (let n = 1; n <= stages; n++) {
			await cp(join(solution, "reference", `stage${n}`), copy, { recursive: true });
			const r = await check(copy, { record: true, assumeAnswered: true });
			if (r.failed === undefined || r.stage > n) continue;
			const why = r.failed === "types" ? "it does not type-check" : "a test fails";
			problems.push(`a learner with the code of reference/stage${n} does not get past stage ${r.stage}, ${why}:\n${r.output}`);
		}
		return problems;
	});
}

async function stagesProblems(dir: string): Promise<string[]> {
	const problems = await stageProblems(dir);
	return problems.length > 0 ? problems : stageRuns(dir);
}

const checkers: Record<string, Checker> = {
	hints: async (dir) => hintProblems(await readOptional(join(solutionOf(dir), "HINTS.md"))),
	done: doneProblems,
	headers: (dir) => headerProblems(dir, solutionOf(dir)),
	compare: compareProblems,
	stages: stagesProblems,
};

const codeOnly = ["done", "headers"];

/** The modes that have something to look at in a few exercises only, so that the last line does not count the others. */
const partial: Record<string, { kind: string; concerns: (dir: string) => Promise<boolean> }> = {
	compare: { kind: "exercises with two designs", concerns: (dir) => exists(join(solutionOf(dir), "compare")) },
	stages: { kind: "staged exercises", concerns: async (dir) => stageCount((await tsFiles(dir)).filter(isTest)) > 1 },
};

export const modes = Object.keys(checkers);

export async function verifyContent(mode: string, only?: string): Promise<boolean> {
	const checker = checkers[mode];
	if (checker === undefined) throw new Error(`unknown verify mode ${mode}`);
	const all = await exercisesIn("exercises", only);
	// A document exercise has no code, so no header and no Done when:.
	const documents = await Promise.all(all.map(documentOf));
	const dirs = codeOnly.includes(mode) ? all.filter((_, i) => documents[i] === undefined) : all;
	let bad = 0;
	let looked = 0;
	const { kind = "exercises", concerns = async () => true } = partial[mode] ?? {};
	const checkEach = async (): Promise<void> => {
		for (const dir of dirs) {
			const problems = await checker(dir);
			if (problems.length > 0 || (await concerns(dir))) looked++;
			if (problems.length === 0) continue;
			bad++;
			for (const p of problems) console.log(styleText("red", `✗ ${nameOf(dir)}: ${p}`));
		}
	};
	await sayIfSlow(checkEach, STILL_MANY);
	console.log(
		bad === 0
			? styleText("green", `verify ${mode}: all ${looked} ${kind} pass.`)
			: styleText("red", `verify ${mode}: ${bad} of ${looked} ${kind} have problems.`),
	);
	return bad === 0;
}
