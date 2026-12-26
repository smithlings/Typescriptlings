// `drill`: five triage cases from what the learner has finished, chosen by
// cues.json, without saying which chapter or idea a case comes from.
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { check, exercises } from "./check.ts";
import { type Cues, orderCues, readCues, recordCues, today } from "./cues.ts";
import { documentOf, hasMarker, nameOf, ROOT, readOptional, solutionOf } from "./paths.ts";
import { readJson, writeState } from "./state.ts";
import { block } from "./text.ts";
import {
	calibration,
	explain,
	type Graded,
	grade,
	hastyLine,
	type KeyEntry,
	parseCases,
	parseKey,
	readVerdict,
	sureProblem,
	toAnswer,
	verdictProblem,
} from "./triage.ts";

export const DRILL_SIZE = 5;

export interface DrillCase {
	/** `<path>#<n>`, the key in drill.json. */
	id: string;
	title: string;
	prompt: string[];
	key: KeyEntry;
	/** Already met in a triage exercise, so it is not new even if no drill showed it. */
	met: boolean;
}

/** Case id to the ISO date a drill last showed it. */
export type Shown = Map<string, string>;

/**
 * Picks the cases of one drill: one per cue in orderCues' order, then a second
 * one, and more only while the drill is still short. Within a cue, new
 * cases come first, then those met in an exercise, then the least recently shown.
 * What a drill has already shown today only fills up a short one, and never
 * from a cue with a single case, whose answer the learner still remembers.
 */
export function selectCases(pool: DrillCase[], cues: Cues, shown: Shown, date: string, random: () => number): DrillCase[] {
	const rank = (c: DrillCase): string => shown.get(c.id) ?? (c.met ? "0" : "");
	const byCue = Map.groupBy(pool, (c) => c.key.cue);
	const queues = orderCues(byCue.keys(), cues, date, random).map((cue) => {
		const order = byCue.get(cue)!.map((c) => ({ c, rank: rank(c), tie: random() }));
		return order.sort((a, b) => (a.rank === b.rank ? a.tie - b.tie : a.rank < b.rank ? -1 : 1)).map((o) => o.c);
	});
	const isRepeat = (c: DrillCase): boolean => shown.get(c.id) === date;
	const fresh = queues.map((q) => q.filter((c) => !isRepeat(c)));
	const repeats = queues.map((q) => (q.length > 1 ? q.filter(isRepeat) : []));
	const out: DrillCase[] = [];
	for (const group of [fresh, repeats]) {
		const longest = Math.max(0, ...group.map((q) => q.length));
		for (let round = 0; round < longest; round++) {
			for (const q of group) if (q[round] !== undefined && out.length < DRILL_SIZE) out.push(q[round]!);
		}
	}
	return out;
}

/** What the drill talks to: stdin and stdout, or a test. */
export interface Terminal {
	/** The next line typed, or undefined when the input has ended. */
	ask(prompt: string): Promise<string | undefined>;
	print(text: string): void;
}

/** Asks until the answer is valid, with the same help after each one that is not. */
async function askUntil(t: Terminal, prompt: string, help: string, valid: (text: string) => boolean): Promise<string | undefined> {
	for (;;) {
		const text = (await t.ask(prompt))?.trim();
		if (text === undefined) return undefined;
		if (valid(text)) return text;
		t.print(help);
	}
}

/** Asks the cases in turn; answered runs after each one, so stopping halfway keeps what was done. */
export async function runDrill(
	cases: DrillCase[],
	t: Terminal,
	answered: (c: DrillCase, right: boolean) => Promise<void>,
): Promise<Graded[]> {
	const graded: Graded[] = [];
	for (const [i, c] of cases.entries()) {
		t.print(`\nCase ${i + 1} of ${cases.length}: ${c.title}\n\n${block(c.prompt.join("\n"))}\n`);
		const verdict = await askUntil(
			t,
			"fine, broken or depends? ",
			"Type one of the three words, or its first letter.",
			(v) => verdictProblem(v, true) === undefined,
		);
		const question = verdict !== undefined && readVerdict(verdict, true) === "depends" ? "which one fact decides it? " : "why? ";
		const why =
			verdict === undefined
				? undefined
				: await askUntil(t, question, "A few words are enough. You compare them with the explanation.", (w) => w !== "");
		const sure =
			why === undefined
				? undefined
				: await askUntil(
						t,
						"how sure, 50 to 100? ",
						"Type a number from 50 (a coin toss) to 100 (certain).",
						(s) => sureProblem(s, false) === undefined,
					);
		if (verdict === undefined || why === undefined || sure === undefined) {
			t.print("\nThe input ended, so the drill stops here.");
			break;
		}
		const answer = toAnswer(verdict, why, sure);
		const result = grade(answer, c.key);
		graded.push(result);
		await answered(c, result.right);
		t.print(`\n${explain(answer, c.key, true)}`);
	}
	return graded;
}

/** The calibration, the learner's own lines for what they missed, and last the score. */
export function drillSummary(graded: Graded[], cues: Cues): string {
	if (graded.length === 0) return "No case answered.";
	const out = [...hastyLine(graded), ...calibration(graded)];
	const missed = new Set(graded.filter((g) => !g.right).map((g) => g.cue));
	if (missed.size > 0) out.push("", "The cues of the cases you got wrong, in your own words where you wrote them down:");
	for (const cue of missed) {
		const line = cues.get(cue)?.line ?? "";
		out.push(`  ${cue}: ${line === "" ? "You have not written a note for this cue yet. guides/instincts.md has its row." : line}`);
	}
	out.push("", `Score: ${graded.filter((g) => g.right).length} of ${graded.length}.`);
	return out.join("\n");
}

/** Every directory under drills/, as absolute paths. */
export async function drillDirs(): Promise<string[]> {
	try {
		const entries = await readdir(join(ROOT, "drills"), { withFileTypes: true });
		return entries
			.filter((e) => e.isDirectory())
			.map((e) => join(ROOT, "drills", e.name))
			.sort();
	} catch {
		return [];
	}
}

/** Decided without running tests: no marker left, or a document exercise complete in the state dir. */
async function isFinished(dir: string): Promise<boolean> {
	if ((await documentOf(dir)) !== undefined) return (await check(dir, { documents: "saved" })).failed === undefined;
	return !(await hasMarker(dir));
}

async function casesIn(dir: string, keyDir: string, path: string, met: boolean): Promise<DrillCase[]> {
	const doc = await readOptional(join(dir, "TRIAGE.md"));
	const key = await readOptional(join(keyDir, "KEY.md"));
	if (doc === undefined || key === undefined) throw new Error(`${path} needs a TRIAGE.md and a KEY.md`);
	const cases = parseCases(doc);
	return parseKey(key).flatMap((k) => {
		const c = cases.find((c) => c.n === k.n);
		return c === undefined ? [] : [{ id: `${path}#${k.n}`, title: c.title, prompt: c.prompt, key: k, met }];
	});
}

/** The cases the learner has unlocked and, when there are none, what unlocks the first ones. */
async function loadPool(): Promise<{ pool: DrillCase[]; unlock: string }> {
	const pool: DrillCase[] = [];
	const triages: string[] = [];
	const open = new Map<string, string[]>();
	for (const dir of await exercises("exercises")) {
		const name = nameOf(dir);
		const chapter = name.split("/")[0]!;
		const left = open.getOrInsertComputed(chapter, () => []);
		const isTriage = (await documentOf(dir)) === "TRIAGE.md";
		if (!(await isFinished(dir))) {
			left.push(name);
			if (isTriage) triages.push(name);
		} else if (isTriage) pool.push(...(await casesIn(dir, solutionOf(dir), name, true)));
	}
	const banks: string[][] = [];
	for (const dir of await drillDirs()) {
		const left = open.get(nameOf(dir));
		if (left === undefined) continue;
		if (left.length > 0) banks.push(left);
		else pool.push(...(await casesIn(dir, dir, `drills/${nameOf(dir)}`, false)));
	}
	const nearest = banks.sort((a, b) => a.length - b.length)[0];
	let unlock = "This repo has no triage exercises or drills yet.";
	if (triages[0] !== undefined) unlock = `Nothing to drill yet. Finish ${triages[0]} and its cases join the drill.`;
	else if (nearest !== undefined) {
		const chapter = nearest[0]!.split("/")[0];
		unlock = `Nothing to drill yet. Finish chapter ${chapter} (${nearest.length} left, next ${nearest[0]}) and its cases join the drill.`;
	}
	return { pool, unlock };
}

function parseShown(text: string): Shown {
	const damaged = "drill.json is damaged";
	const data: unknown = JSON.parse(text);
	if (data === null || typeof data !== "object") throw new Error(damaged);
	return new Map(
		Object.entries(data).map(([id, date]) => {
			if (typeof date !== "string") throw new Error(`${damaged} (${id})`);
			return [id, date];
		}),
	);
}

export async function drill(t: Terminal): Promise<void> {
	const { pool, unlock } = await loadPool();
	if (pool.length === 0) {
		t.print(unlock);
		return;
	}
	let cues = await readCues();
	const shown = await readJson("drill.json", parseShown);
	const cases = selectCases(pool, cues, shown, today(), Math.random);
	if (cases.length === 0) {
		t.print("You have answered every case you can get today. Come back tomorrow, or finish more exercises.");
		return;
	}
	t.print(`${cases.length} case${cases.length === 1 ? "" : "s"}. Is each one fine, broken, or does it depend?`);
	const graded = await runDrill(cases, t, async (c, right) => {
		cues = await recordCues([{ cue: c.key.cue, caught: right }], new Map());
		shown.set(c.id, today());
		await writeState(`${JSON.stringify(Object.fromEntries(shown), null, "\t")}\n`, "drill.json");
	});
	t.print(`\n${drillSummary(graded, cues)}`);
}
