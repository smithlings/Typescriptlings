// The content checks behind `verify hints|done|headers|compare`. Each prints
// one line per problem and returns whether there were none.
import { copyFile, mkdir, mkdtemp, rm, stat } from "node:fs/promises";
import { join } from "node:path";
import { styleText } from "node:util";
import { exercises, test } from "./check.ts";
import { doneProblems, headerProblems } from "./done.ts";
import { hintProblems } from "./hints.ts";
import { isTest, nameOf, readOptional, solutionOf, tsFiles } from "./paths.ts";
import { STATE } from "./state.ts";

type Checker = (dir: string) => Promise<string[]>;

const exists = (path: string): Promise<boolean> =>
	stat(path).then(
		() => true,
		() => false,
	);

/** Copies the non-test sources of src and the given test files into a temp dir and runs the tests. */
async function testWith(src: string, tests: string[]): Promise<string | undefined> {
	// Not under node_modules: Node refuses to strip types there.
	await mkdir(join(STATE, "tmp"), { recursive: true });
	const tmp = await mkdtemp(join(STATE, "tmp", "compare-"));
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

const checkers: Record<string, Checker> = {
	hints: async (dir) => hintProblems(await readOptional(join(solutionOf(dir), "HINTS.md"))),
	done: doneProblems,
	headers: (dir) => headerProblems(dir, solutionOf(dir)),
	compare: compareProblems,
};

export const modes = Object.keys(checkers);

export async function verifyContent(mode: string): Promise<boolean> {
	const checker = checkers[mode];
	if (checker === undefined) throw new Error(`unknown verify mode ${mode}`);
	const dirs = await exercises("exercises");
	let bad = 0;
	for (const dir of dirs) {
		const problems = await checker(dir);
		if (problems.length === 0) continue;
		bad++;
		for (const p of problems) console.log(styleText("red", `✗ ${nameOf(dir)}: ${p}`));
	}
	console.log(
		bad === 0
			? styleText("green", `verify ${mode}: all ${dirs.length} exercises pass.`)
			: styleText("red", `verify ${mode}: ${bad} of ${dirs.length} exercises have problems.`),
	);
	return bad === 0;
}
