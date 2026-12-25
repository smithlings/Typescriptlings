// What the learner's judgement knows and misses, per cue: cues.json, the
// spaced repetition that orders the drill, and the `## Next time` lines a
// miss asks for in every document exercise.
import { readJson, writeState } from "./state.ts";
import { bodyOf, type Part, parts } from "./text.ts";

export interface Cue {
	seen: number;
	caught: number;
	/** 0 after a miss; every catch moves it up one, to a longer wait. */
	box: number;
	/** ISO date from which the drill asks for this cue again. */
	due: string;
	/** The learner's own Next time line, "" until they write one. */
	line: string;
}

// A Map, not an object: a cue may be called "constructor".
export type Cues = Map<string, Cue>;

export interface Outcome {
	cue: string;
	caught: boolean;
}

/** Days until a cue is due again, by box. */
const BOX_DAYS = [0, 1, 3, 7, 16, 35];

/** The learner's local date, as cues.json stores it. */
export const today = (): string => Temporal.Now.plainDateISO().toString();

export function applyOutcome(cues: Cues, o: Outcome, date: string): Cues {
	const old = cues.get(o.cue) ?? { seen: 0, caught: 0, box: 0, due: date, line: "" };
	const box = o.caught ? Math.min(old.box + 1, BOX_DAYS.length - 1) : 0;
	const due = Temporal.PlainDate.from(date).add({ days: BOX_DAYS[box]! }).toString();
	return new Map(cues).set(o.cue, { ...old, seen: old.seen + 1, caught: old.caught + (o.caught ? 1 : 0), box, due });
}

function shuffle<T>(items: Iterable<T>, random: () => number): T[] {
	const out = [...items];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[out[i], out[j]] = [out[j]!, out[i]!];
	}
	return out;
}

/** Due cues first, oldest first, then cues never seen, then the nearest due. Ties fall at random. */
export function orderCues(ids: Iterable<string>, cues: Cues, date: string, random: () => number): string[] {
	const rank = (id: string): string => {
		const due = cues.get(id)?.due;
		if (due === undefined) return "1";
		return due <= date ? `0 ${due}` : `2 ${due}`;
	};
	return shuffle(new Set(ids), random).sort((a, b) => (rank(a) < rank(b) ? -1 : rank(a) > rank(b) ? 1 : 0));
}

function isCue(v: unknown): v is Cue {
	if (v === null || typeof v !== "object") return false;
	const c = v as Record<string, unknown>;
	return (
		[c.seen, c.caught, c.box].every((n) => Number.isInteger(n)) &&
		typeof c.line === "string" &&
		typeof c.due === "string" &&
		/^\d{4}-\d\d-\d\d$/.test(c.due)
	);
}

export function parseCues(text: string): Cues {
	const damaged = "cues.json is damaged";
	let data: unknown;
	try {
		data = JSON.parse(text);
	} catch (err) {
		throw new Error(damaged, { cause: err });
	}
	if (data === null || typeof data !== "object") throw new Error(damaged);
	const cues: Cues = new Map();
	for (const [id, cue] of Object.entries(data)) {
		if (!isCue(cue)) throw new Error(`${damaged} (${id})`);
		cues.set(id, cue);
	}
	return cues;
}

export const readCues = async (): Promise<Cues> => readJson("cues.json", parseCues);

/** Counts outcomes and keeps the newest Next time line of every cue that has one. */
export async function recordCues(outcomes: Outcome[], lessons: Map<string, string>): Promise<Cues> {
	let cues = await readCues();
	for (const o of outcomes) cues = applyOutcome(cues, o, today());
	for (const [id, line] of lessons) {
		const cue = cues.get(id);
		if (cue !== undefined) cues.set(id, { ...cue, line });
	}
	await writeState(`${JSON.stringify(Object.fromEntries(cues), null, "\t")}\n`, "cues.json");
	return cues;
}

export const NEXT_TIME = "Next time";

/** Reads `cue-id: Next time I see ..., I check ...`; "I try" or "I will ask" will do as well. A half-written line, or the template itself, is not a lesson. */
export function parseLesson(line: string): { cue: string; text: string } | undefined {
	const m = /^\s*(?:[-*]\s+)?`?([a-z0-9]+(?:-[a-z0-9]+)*)`?\s*:\s*(.*\bnext time i see\s+\S.*\W(?:i|i'll|i’ll)\s+\w+\s+\S.*)$/i.exec(line);
	if (m === null || /i see \.\.\.,? i check \.\.\./i.test(m[2]!)) return undefined;
	return { cue: m[1]!.toLowerCase(), text: m[2]!.trim() };
}

/** The lessons under `## Next time`, by cue. */
export function lessonsIn(all: Part[]): Map<string, string> {
	const out = new Map<string, string>();
	for (const line of bodyOf(all, NEXT_TIME) ?? []) {
		const lesson = parseLesson(line);
		if (lesson !== undefined) out.set(lesson.cue, lesson.text);
	}
	return out;
}

/** The saved lessons for the missed cues, updated from the document. */
export function keepLessons(missed: string[], saved: Map<string, string>, written: Map<string, string>): Map<string, string> {
	const out = new Map(saved);
	for (const cue of missed) {
		const text = written.get(cue);
		if (text !== undefined) out.set(cue, text);
	}
	return out;
}

export const formatLessons = (lessons: Map<string, string>): string =>
	`## ${NEXT_TIME}\n${[...lessons].map(([cue, text]) => `${cue}: ${text}\n`).join("")}`;

/**
 * What to print while missed cues have no lesson yet, or "" when none is
 * waiting. A line in the document that names such a cue was not accepted, so it gets the reason.
 */
export function waitingFor(missed: string[], lessons: Map<string, string>, file: string, doc: string): string {
	const waiting = missed.filter((cue) => !lessons.has(cue));
	if (waiting.length === 0) return "";
	const written = bodyOf(parts(doc).parts, NEXT_TIME) ?? [];
	const names = (line: string, cue: string): boolean =>
		line
			.toLowerCase()
			.split(/[^a-z0-9-]+/)
			.includes(cue);
	const refused = waiting.filter((cue) => written.some((line) => names(line, cue)));
	return [
		`Last step: under "## ${NEXT_TIME}" in ${file}, write one line for each of these cues, in this form:`,
		...waiting.map((cue) => `  ${cue}: Next time I see ..., I check ...`),
		...refused.map(
			(cue) =>
				`Your line for ${cue} does not count yet. After "${cue}:" it needs "Next time I see", the warning sign, and what you do then, as in "I check" or "I try".`,
		),
	].join("\n");
}
