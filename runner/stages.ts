// Gates 5 and 6: staged exercises. <x>.test.ts is stage 1, <x>.stageN.test.ts
// is stage N, run only once the stages before it pass. Each time a stage
// first passes the learner's code is snapshotted, and the runner reports how
// much of it the stage changed next to how much the reference changed.
import { join } from "node:path";
import { compareFiles, describe } from "./diff.ts";
import { nameOf, readSources, solutionOf } from "./paths.ts";
import { STATE, writeState } from "./state.ts";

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

/** Keeps the code as first seen, before any stage passed: stage 0. */
export const startSnapshot = (dir: string): Promise<unknown> => snapshot(dir, 0);

/**
 * Records that stage n passed (snapshotting the code the first time) and
 * returns the cost line: what the stage changed in the learner's code and in
 * solutions/<name>/reference/.
 */
export async function stageCost(dir: string, n: number): Promise<string> {
	const mine = compareFiles(await snapshot(dir, n - 1), await snapshot(dir, n));
	const refs = join(solutionOf(dir), "reference");
	const before = n === 1 ? await snapshot(dir, 0) : await readSources(join(refs, `stage${n - 1}`));
	const after = await readSources(join(refs, `stage${n}`));
	const ref = after.size === 0 ? "no reference for this stage" : `the reference ${describe(compareFiles(before, after))}`;
	return `stage ${n}: you changed ${describe(mine)}; ${ref}.`;
}
