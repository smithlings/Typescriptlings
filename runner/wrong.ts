// `verify wrong`: the solutions in solutions/<name>/wrong/ must not pass.
// Each one was accepted by the tests once, so this keeps a hole closed.
import { cp, mkdir, readdir, readFile, rm, symlink } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { stripVTControlCharacters, styleText } from "node:util";
import { exercisesIn, test, typecheck } from "./check.ts";
import { currentPack, missingIn, NOT_RUN } from "./pack.ts";
import { filesUnder, isTest, nameOf, REPO, ROOT, STATE, solutionOf, tsFiles } from "./paths.ts";
import { skippedStages, stageOf } from "./stages.ts";
import { scratch } from "./state.ts";
import { labelled, lines } from "./text.ts";

/** What a wrong solution says about itself in its first two lines. */
export interface Claim {
	/** What is wrong with it. */
	wrong: string;
	/** The title of the test that rejects it, or `file.ts TS1234` when the type check does. */
	caught: string;
}

/** Reads `// Wrong: ...` and `// Caught by: ...` from the first two lines, or undefined. */
export function claimOf(text: string): Claim | undefined {
	const [first, second] = lines(text).map((l) => l.replace(/^\/\/\s*/, ""));
	const wrong = labelled(first ?? "", ["Wrong"])?.text;
	const caught = labelled(second ?? "", ["Caught by"])?.text;
	return wrong && caught ? { wrong, caught } : undefined;
}

/** Why this system cannot show what is wrong, from a third line such as `// Not on windows: ...`, or undefined. */
export function notHere(text: string, platform: string = process.platform): string | undefined {
	return labelled((lines(text)[2] ?? "").replace(/^\/\/\s*/, ""), [`Not on ${platform === "win32" ? "windows" : platform}`])?.text;
}

/** The type errors in tsc's output, as `file.ts TS1234`, without repeats. */
function typeErrors(output: string): string[] {
	const found = lines(output).flatMap((l) => {
		const m = /^(.+?):\d+:\d+ - error (TS\d+):/.exec(l);
		return m === null ? [] : [`${basename(m[1]!)} ${m[2]}`];
	});
	return [...new Set(found)];
}

/** The titles of the tests that failed, from the spec reporter's output. */
function failedTests(output: string): string[] {
	const found = lines(output).flatMap((l) => /^\s*✖ (.+) \([\d.]+ms\)/.exec(l)?.[1] ?? []);
	return [...new Set(found)];
}

/**
 * Why this failure is not the intended one, or undefined when it is. A type
 * error must be the only kind there is, because the tests never ran after it.
 */
export function wrongReason(caught: string, failed: "types" | "tests", raw: string): string | undefined {
	const output = stripVTControlCharacters(raw);
	const missing = missingIn(output);
	if (missing !== undefined) return `was not run, it needs ${missing}`;
	const found = failed === "types" ? typeErrors(output) : failedTests(output);
	if (failed === "types" ? found.length === 1 && found[0] === caught : found.includes(caught)) return undefined;
	return `should be caught by "${caught}", but failed on ${found.map((f) => `"${f}"`).join(", ") || "something else"}:\n${output}`;
}

const NOT_COPIED = new Set(["compare", "reference", "wrong"]);

/**
 * Calls use with a copy of an exercise or a solution in a small copy of the
 * repo, so that imports of ../_kit and ../../../runner resolve as they do in
 * the original. The copy and the progress recorded for it are gone afterwards.
 * For a pack it is a small copy of the pack, with a link to its node_modules.
 */
export async function inCopy<T>(from: string, use: (copy: string) => Promise<T>): Promise<T> {
	const root = await scratch("wrong");
	const chapter = dirname(from);
	const inPack = currentPack() !== undefined; // a pack has no chapters
	const dir = inPack
		? join(root, basename(chapter), basename(from))
		: join(root, basename(dirname(chapter)), basename(chapter), basename(from));
	const progress = join(STATE, "stages", ...nameOf(root).split("/"));
	try {
		await mkdir(dirname(dir), { recursive: true });
		if (inPack) await symlink(join(ROOT, "node_modules"), join(root, "node_modules"), "junction");
		else {
			await cp(join(REPO, "runner"), join(root, "runner"), { recursive: true });
			await cp(join(REPO, "tsconfig.json"), join(root, "tsconfig.json"));
		}
		const [kits, to] = inPack ? [ROOT, root] : [chapter, dirname(dir)];
		for (const kit of (await readdir(kits)).filter((n) => n.startsWith("_"))) {
			await cp(join(kits, kit), join(to, kit), { recursive: true });
		}
		await cp(from, dir, {
			recursive: true,
			filter: (path) => dirname(path) !== from || !NOT_COPIED.has(basename(path)),
		});
		return await use(dir);
	} finally {
		for (const d of [root, progress]) await rm(d, { recursive: true, force: true });
	}
}

/**
 * Type-checks and tests the solution with the files of overlay on top. Stages
 * after upTo are left out. Undefined when everything passes.
 */
export async function runWith(
	solution: string,
	overlay: string,
	upTo = Number.POSITIVE_INFINITY,
): Promise<{ failed: "types" | "tests"; output: string } | undefined> {
	return inCopy(solution, async (dir) => {
		await cp(overlay, dir, { recursive: true });
		for (const f of (await tsFiles(dir)).filter(isTest)) if (stageOf(f) > upTo) await rm(join(dir, f));

		const types = await typecheck(dir);
		if (types !== undefined) return { failed: "types", output: types };
		const out = await test(dir, (await tsFiles(dir)).filter(isTest));
		if (out === undefined) return undefined;
		const missing = missingIn(out) ?? (await currentPack()?.missing()); // the server may have stopped in the middle
		return { failed: "tests", output: missing === undefined ? out : `${NOT_RUN}${missing}` };
	});
}

/** The claim and the layout problems of one directory under wrong/. */
async function read(solution: string, wrong: string): Promise<{ claim?: Claim; skip?: string; problems: string[] }> {
	const problems: string[] = [];
	const known = new Set(await filesUnder(solution));
	const files = await filesUnder(wrong);
	for (const f of files) if (!known.has(f)) problems.push(`${f} is not a file of the solution, so it replaces nothing`);
	for (const f of files.filter((f) => f.endsWith(".ts"))) {
		const text = await readFile(join(wrong, f), "utf8");
		const claim = claimOf(text);
		if (claim !== undefined) return { claim, skip: notHere(text), problems };
	}
	return { problems: [...problems, "no .ts file starts with the lines `// Wrong: ...` and `// Caught by: ...`"] };
}

/** Whether the test that has to catch a wrong solution is in a stage that this system skips. */
export async function onlySkipped(solution: string, caught: string, platform?: string): Promise<boolean> {
	for (const f of (await tsFiles(solution)).filter(isTest)) {
		if (!(await readFile(join(solution, f), "utf8")).includes(JSON.stringify(caught))) continue;
		return (await skippedStages(solution, [f], platform)).length > 0;
	}
	return false;
}

/** Runs every wrong solution, or those of one chapter or exercise, one at a time. */
export async function verifyWrong(only?: string): Promise<boolean> {
	const dirs = await exercisesIn("exercises", only);
	let count = 0;
	let bad = 0;
	for (const dir of dirs) {
		const solution = solutionOf(dir);
		const all = await readdir(join(solution, "wrong")).catch(() => []);
		for (const slug of all.sort()) {
			count++;
			const wrong = join(solution, "wrong", slug);
			const { claim, skip, problems } = await read(solution, wrong);
			if (skip !== undefined && problems.length === 0) {
				console.log(`- ${nameOf(dir)}/wrong/${slug} is not tested on this system: ${skip}`);
				continue;
			}
			if (claim !== undefined && problems.length === 0) {
				const result = await runWith(solution, wrong);
				if (result !== undefined) {
					const reason = wrongReason(claim.caught, result.failed, result.output);
					if (reason !== undefined) problems.push(reason);
				} else if (await onlySkipped(solution, claim.caught)) {
					console.log(`- ${nameOf(dir)}/wrong/${slug} is not tested on this system, which skips its stage`);
					continue;
				} else problems.push("passes, so the tests accept a wrong solution");
			}
			if (problems.length > 0) bad++;
			for (const p of problems) console.log(styleText("red", `✗ ${nameOf(dir)}/wrong/${slug}: ${p}`));
			if (problems.length === 0) console.log(`${styleText("green", "✓")} ${nameOf(dir)}/wrong/${slug} is caught`);
		}
	}
	console.log(
		bad === 0
			? styleText("green", `verify wrong: all ${count} wrong solutions are caught.`)
			: styleText("red", `verify wrong: ${bad} of ${count} wrong solutions have problems.`),
	);
	return bad === 0;
}
