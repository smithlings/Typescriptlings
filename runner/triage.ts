// Gate 13: TRIAGE.md. Short snippets that are fine, broken or "it depends".
// The percent sign after Sure locks an answer, so an editor that saves on
// every keystroke cannot lock half of one; first answers win over later edits.
import { formatLessons, keepLessons, lessonsIn, type Outcome, waitingFor } from "./cues.ts";
import type { Gate } from "./documents.ts";
import { fields, indent, isFence, keyed, parts, plain } from "./text.ts";

export const VERDICTS = ["fine", "broken", "depends"] as const;
export type Verdict = (typeof VERDICTS)[number];
export const ANSWER_LABELS = ["Verdict", "Why", "Sure"] as const;

export interface Snippet {
	lang: string;
	code: string[];
}

export interface Case {
	n: number;
	title: string;
	/** Everything above the answer lines, as written. */
	prompt: string[];
	/** Prompt lines outside the fences. */
	context: string[];
	snippets: Snippet[];
	/** A fence was opened and not closed. */
	unclosed: boolean;
	verdict: string;
	why: string;
	sure: string;
}

export interface Answer {
	verdict: Verdict;
	why: string;
	/** Percent, 50 to 100. */
	sure: number;
}

export interface KeyEntry {
	n: number;
	verdict: Verdict;
	cue: string;
	text: string;
}

/** The verdict a learner means; the drill also takes a first letter. */
export function readVerdict(text: string, letters = false): string {
	const word = plain(text);
	return (letters && word.length === 1 ? VERDICTS.find((v) => v.startsWith(word)) : undefined) ?? word;
}

const isVerdict = (v: string): v is Verdict => (VERDICTS as readonly string[]).includes(v);

export function parseCases(doc: string): Case[] {
	return parts(doc).parts.flatMap(({ heading, body }) => {
		const m = /^(\d+)\.\s+(.+)$/.exec(heading);
		if (m === null) return [];
		const { before, values } = fields(body, ANSWER_LABELS);
		const context: string[] = [];
		const snippets: Snippet[] = [];
		let open: Snippet | undefined;
		for (const line of before) {
			if (!isFence(line)) (open?.code ?? context).push(line);
			else if (open === undefined) {
				open = { lang: line.trim().slice(3).trim(), code: [] };
				snippets.push(open);
			} else open = undefined;
		}
		return [
			{
				n: Number(m[1]),
				title: m[2]!,
				prompt: before,
				context: context.filter((l) => l.trim() !== ""),
				snippets,
				unclosed: open !== undefined,
				verdict: values.get("Verdict") ?? "",
				why: values.get("Why") ?? "",
				sure: values.get("Sure") ?? "",
			},
		];
	});
}

/** Reads a triage KEY.md; throws on an entry that makes no sense, since nothing can be scored against it. */
export function parseKey(key: string): KeyEntry[] {
	return parts(key).parts.map(({ heading, body }) => {
		const { values, text } = keyed(body, ["verdict", "cue"]);
		const verdict = values.get("verdict")?.toLowerCase() ?? "";
		if (!/^\d+$/.test(heading)) throw new Error(`KEY.md: "## ${heading}" is not a case number`);
		if (!isVerdict(verdict)) throw new Error(`KEY.md, case ${heading}: verdict is "${verdict}", want fine, broken or depends`);
		return { n: Number(heading), verdict, cue: values.get("cue") ?? "", text };
	});
}

export function verdictProblem(text: string, letters = false): string | undefined {
	if (text === "") return "Verdict is empty";
	return isVerdict(readVerdict(text, letters)) ? undefined : `Verdict must be fine, broken or depends, not "${text}"`;
}

/** The percent sign may be left out in the drill, where Enter ends the answer. */
export function sureProblem(text: string, signNeeded: boolean): string | undefined {
	if (text === "") return "Sure is empty";
	const m = /^(\d+)\s*(%?)\.?$/.exec(text);
	if (m === null) return `Sure must be a number from 50% to 100%, not "${text}"`;
	// First the sign: a 9 without one may be on its way to 90%.
	if (signNeeded && m[2] === "") return `Sure is ${text} without a percent sign; adding it locks the answer`;
	if (Number(m[1]) < 50) return `Sure starts at 50%, a coin toss, not ${text}: if you are less sure than that, another verdict fits better`;
	return Number(m[1]) > 100 ? `Sure ends at 100%, not ${text}` : undefined;
}

/** What keeps a case from locking; empty when it is ready. */
export const answerProblems = (c: Case): string[] =>
	[verdictProblem(c.verdict), c.why === "" ? "Why is empty" : undefined, sureProblem(c.sure, true)].filter((p) => p !== undefined);

export const toAnswer = (verdict: string, why: string, sure: string): Answer => ({
	verdict: readVerdict(verdict, true) as Verdict,
	why,
	sure: Number.parseInt(sure, 10),
});

export interface Graded {
	cue: string;
	sure: number;
	right: boolean;
	/** The answer was depends: whether the learner called it broken. */
	hasty?: boolean;
}

const BANDS = [
	[50, 69],
	[70, 89],
	[90, 100],
] as const;

/** How often the learner was right at each level of confidence; bands without answers are left out. */
export function calibration(graded: Graded[]): string[] {
	return BANDS.flatMap(([low, high]) => {
		const band = graded.filter((g) => g.sure >= low && g.sure <= high);
		if (band.length === 0) return [];
		return [`When you said ${low} to ${high}% you were right ${band.filter((g) => g.right).length} of ${band.length}.`];
	});
}

export const grade = (answer: Answer, key: KeyEntry): Graded => ({
	cue: key.cue,
	sure: answer.sure,
	right: answer.verdict === key.verdict,
	...(key.verdict === "depends" ? { hasty: answer.verdict === "broken" } : {}),
});

/** How often the learner said broken where a fact was missing, a habit that the cues do not show. */
export function hastyLine(graded: Graded[]): string[] {
	const open = graded.filter((g) => g.hasty !== undefined);
	const hasty = open.filter((g) => g.hasty).length;
	return hasty === 0 ? [] : [`You said broken where the answer is depends: ${hasty} of ${open.length}.`];
}

const HASTY =
	"\n\n  Which sentence above the code says that the failure will happen? If there is\n  none, ask what you would have to know. That missing fact is the answer.";

/** The full result of one answer, with the key's explanation. The drill adds the reason, which no document keeps. */
export function explain(answer: Answer, key: KeyEntry, withWhy = false): string {
	const result = answer.verdict === key.verdict ? "Right" : "Wrong";
	const why = withWhy ? `${indent(`you said: ${answer.why}`)}\n\n` : "";
	return `You said ${answer.verdict}, ${answer.sure}% sure. ${result}, the answer is ${key.verdict}.\n${why}${indent(key.text)}${grade(answer, key).hasty ? HASTY : ""}`;
}

export interface Progress {
	/** The kept answers of cases 1, 2, ... */
	locked: Answer[];
	lessons: Map<string, string>;
}

const missedIn = (key: KeyEntry[], locked: Answer[]): string[] => [
	...new Set(key.filter((k, i) => locked[i] !== undefined && locked[i].verdict !== k.verdict).map((k) => k.cue)),
];

/** The first open case without a heading. Its text then belongs to the case above, so nothing after it can be read. */
const lostCase = (cases: Case[], key: KeyEntry[], locked: number): number | undefined =>
	key.slice(locked).find((k) => !cases.some((c) => c.n === k.n))?.n;

function openCase(cases: Case[], key: KeyEntry[], locked: number): string {
	const lost = lostCase(cases, key, locked);
	if (lost !== undefined)
		return `The heading of case ${lost} is missing from TRIAGE.md. Put back its line, "## ${lost}. " and a title, and check that every \`\`\` fence is closed.\nNo further case locks until then.`;
	const n = locked + 1;
	const total = key.length;
	const c = cases.find((c) => c.n === n)!;
	const next = `Next: case ${n} of ${total}, "${c.title}".`;
	const early = cases.filter((l) => l.n > n && l.n <= total && answerProblems(l).length === 0).map((l) => l.n);
	const kept = early.length === 0 ? "" : `\nAnswered early: ${early.join(", ")}. An answer counts once the cases before it are answered.`;
	if (c.verdict === "" && c.why === "" && c.sure === "") {
		return `${next} Fill in Verdict (fine, broken or depends), Why, and last Sure (50% to 100%).\nThe percent sign locks the answer: later edits do not count.${kept}`;
	}
	return `${next} Not locked yet:\n${answerProblems(c)
		.map((p) => `  - ${p}`)
		.join("\n")}${kept}`;
}

function summary(key: KeyEntry[], locked: Answer[]): string {
	const graded = key.map((k, i) => grade(locked[i]!, k));
	const out = [`Score: ${graded.filter((g) => g.right).length} of ${graded.length}.`];
	const missed = [...Map.groupBy(graded, (g) => g.cue)].filter(([, all]) => all.some((g) => !g.right));
	if (missed.length > 0) out.push("By cue:");
	for (const [cue, all] of missed) out.push(`  ${cue}: ${all.filter((g) => g.right).length} of ${all.length}`);
	return [...out, ...hastyLine(graded), ...calibration(graded)].join("\n");
}

export const triage: Gate<Progress> = {
	folder: "triage",

	parse(saved) {
		const { parts: all } = parts(saved);
		const locked = all
			.filter((p) => /^\d+$/.test(p.heading))
			.map((p) => {
				const { values } = fields(p.body, ANSWER_LABELS);
				return toAnswer(values.get("Verdict") ?? "", values.get("Why") ?? "", values.get("Sure") ?? "");
			});
		return { locked, lessons: lessonsIn(all) };
	},

	format: ({ locked, lessons }) =>
		[...locked.map((a, i) => `## ${i + 1}\nVerdict: ${a.verdict}\nWhy: ${a.why}\nSure: ${a.sure}%\n`), formatLessons(lessons)].join("\n"),

	advance(docs, saved) {
		const cases = parseCases(docs.doc);
		const key = parseKey(docs.key);
		const locked = [...saved.locked];
		while (locked.length < key.length && lostCase(cases, key, locked.length) === undefined) {
			const c = cases.find((c) => c.n === locked.length + 1);
			if (c === undefined || answerProblems(c).length > 0) break;
			locked.push(toAnswer(c.verdict, c.why, c.sure));
		}
		const lessons = keepLessons(missedIn(key, locked), saved.lessons, lessonsIn(parts(docs.doc).parts));
		return { locked, lessons };
	},

	outcomes: (docs, before, after): Outcome[] =>
		parseKey(docs.key)
			.slice(before.locked.length, after.locked.length)
			.map((k, i) => ({ cue: k.cue, caught: after.locked[before.locked.length + i]!.verdict === k.verdict })),

	judge(docs, before, after) {
		const cases = parseCases(docs.doc);
		const key = parseKey(docs.key);
		const { locked, lessons } = after;
		const missed = missedIn(key, locked);
		const allLocked = locked.length >= key.length;
		const waiting = allLocked ? waitingFor(missed, lessons, "TRIAGE.md", docs.doc) : "";
		// Every case this run locked is explained in full. A rerun explains the last one again, or
		// every missed one once all are answered.
		const isFull = (i: number): boolean =>
			i >= before.locked.length || (allLocked ? locked[i]!.verdict !== key[i]?.verdict : i === locked.length - 1);
		const out: string[] = [];
		const older: string[] = [];
		for (const [i, a] of locked.entries()) {
			const k = key[i];
			if (k === undefined) break;
			const now = cases.find((c) => c.n === k.n);
			if (!isFull(i)) older.push(`  ${k.n}. ${a.verdict}: ${a.verdict === k.verdict ? "right" : `wrong, the answer is ${k.verdict}`}`);
			else out.push(`Case ${k.n}, "${now?.title ?? ""}". ${explain(a, k)}`);
			if (now !== undefined && answerProblems(now).length === 0) {
				const edited = toAnswer(now.verdict, now.why, now.sure);
				if (edited.verdict !== a.verdict || edited.sure !== a.sure) {
					(isFull(i) ? out : older).push(`  (case ${k.n} was edited after it locked; your first answer, ${a.verdict} ${a.sure}%, counts)`);
				}
			}
		}
		if (older.length > 0) out.unshift(older.join("\n"));
		if (!allLocked) out.push(openCase(cases, key, locked.length));
		else out.push(summary(key, locked));
		if (waiting !== "") out.push(waiting);
		let progress: string | undefined;
		if (waiting !== "") progress = "Next time lines";
		else if (!allLocked && locked.length > 0) progress = `case ${locked.length + 1} of ${key.length}`;
		return { done: allLocked && waiting === "", missed, report: out.join("\n\n"), answered: allLocked, progress };
	},
};
