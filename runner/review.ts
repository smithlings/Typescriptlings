// Gate 14: REVIEW.md. The learner reviews change.diff, a pull request whose
// tests pass, one `file:line sentence` per comment. The first submitted
// comments are kept and matched against the problems the author planted.
import { formatLessons, keepLessons, lessonsIn, type Outcome, waitingFor } from "./cues.ts";
import type { Gate } from "./documents.ts";
import { bodyOf, indent, keyed, lines, parts, SUBMIT, submitted } from "./text.ts";

export const COMMENTS = "Your comments";
/** In the order that decides when a comment could be about several entries. */
export const KINDS = ["problem", "extra", "fine", "style"] as const;
export type Kind = (typeof KINDS)[number];

export interface Comment {
	file: string;
	line: number;
	text: string;
}

export interface Place {
	file: string;
	line: number;
}

export interface Entry {
	file: string;
	from: number;
	to: number;
	/** Further lines where a comment counts for this entry, in any file of the change. */
	also: Place[];
	/** An extra is a fair remark that is not one of the planted problems; it never counts. */
	kind: Kind;
	/** "" when a style entry has none. */
	cue: string;
	text: string;
}

/** Reads `file:line sentence`. A range, such as cart.ts:7-9, counts as its first line. */
export function parseComment(line: string): Comment | undefined {
	const m = /^\s*(?:[-*]\s+)?`?([^\s:`]+):(\d+)(?:[-\u2013]\d+)?`?:?\s+(\S.*)$/.exec(line);
	return m === null ? undefined : { file: m[1]!, line: Number(m[2]), text: m[3]!.trim() };
}

/** The files a change.diff shows. */
export const changedFiles = (change: string): string[] =>
	lines(change)
		.filter((l) => l.startsWith("=== "))
		.map((l) => l.slice(4).trim());

/** The number of the last line that a change.diff shows of a file; 0 for a deleted one. */
function lastLine(change: string, file: string): number {
	const all = lines(change);
	const start = all.findIndex((l) => l.startsWith("=== ") && l.slice(4).trim() === file) + 1;
	const end = all.findIndex((l, i) => i >= start && l.startsWith("=== "));
	const numbers = all.slice(start, end === -1 ? undefined : end).map((l) => Number(/^ *(\d+)(?: |$)/.exec(l)?.[1] ?? 0));
	return Math.max(0, ...numbers);
}

const commentLines = (doc: string): string[] => (bodyOf(parts(doc).parts, COMMENTS) ?? []).filter((l) => l.trim() !== "");

/** The comments as written, and what is wrong with those that cannot be matched. */
export function readComments(doc: string, change: string): { comments: Comment[]; problems: string[] } {
	const comments: Comment[] = [];
	const problems: string[] = [];
	const files = changedFiles(change);
	for (const line of commentLines(doc)) {
		const c = parseComment(line);
		if (c === undefined)
			problems.push(`"${line.trim()}" is not in the form file:line sentence, such as ${files[0] ?? "cart.ts"}:12 what is wrong`);
		else if (!files.includes(c.file)) problems.push(`"${line.trim()}" names ${c.file}, which is not in change.diff (${files.join(", ")})`);
		else {
			const last = lastLine(change, c.file);
			if (last > 0 && (c.line < 1 || c.line > last))
				problems.push(`"${line.trim()}" names line ${c.line}, but ${c.file} has lines 1 to ${last}`);
			else comments.push(c);
		}
	}
	return { comments, problems };
}

/**
 * Reads `50, 61-63, other.ts:31-32`. A part without a file is in the given one.
 * The parts that it cannot read are in bad.
 */
export function parseAlso(also: string, file: string): { places: Place[]; bad: string[] } {
	const places: Place[] = [];
	const bad: string[] = [];
	if (also.trim() === "") return { places, bad };
	for (const part of also.split(",").map((p) => p.trim())) {
		const m = /^(?:([^\s:]+):)?(\d+)(?:-(\d+))?$/.exec(part);
		const from = Number(m?.[2]);
		const to = Number(m?.[3] ?? from);
		if (m === null || to < from) bad.push(part);
		else for (let line = from; line <= to; line++) places.push({ file: m[1] ?? file, line });
	}
	return { places, bad };
}

export function parseKey(key: string): Entry[] {
	return parts(key).parts.map(({ heading, body }) => {
		const m = /^`?([^\s:`]+):(\d+)(?:-(\d+))?`?$/.exec(heading);
		if (m === null) throw new Error(`KEY.md: "## ${heading}" is not file:line or file:line-line`);
		const { values, text } = keyed(body, ["kind", "also", "cue"]);
		const kind = KINDS.find((k) => k === values.get("kind")?.toLowerCase());
		if (kind === undefined)
			throw new Error(`KEY.md, ${heading}: kind is "${values.get("kind") ?? ""}", want problem, extra, fine or style`);
		const { places: also, bad } = parseAlso(values.get("also") ?? "", m[1]!);
		if (bad.some((part) => part !== ""))
			throw new Error(`KEY.md, ${heading}: also is "${values.get("also")}", want lines such as 50, 61-63, other.ts:31-32`);
		const from = Number(m[2]);
		return { file: m[1]!, from, to: Number(m[3] ?? from), also, kind, cue: values.get("cue") ?? "", text };
	});
}

/** Whether the entry names the line, in its range or below also. */
const lists = (e: Entry, file: string, line: number): boolean =>
	(e.file === file && line >= e.from && line <= e.to) || e.also.some((p) => p.file === file && p.line === line);

/** Every line the entry names, in its range and below also. */
function placesOf(e: Entry): Place[] {
	const range = Array.from({ length: Math.max(0, e.to - e.from + 1) }, (_, i) => ({ file: e.file, line: e.from + i }));
	const all = new Map([...range, ...e.also].map((p) => [`${p.file}:${p.line}`, p]));
	return [...all.values()].sort((a, b) => (a.file === b.file ? a.line - b.line : a.file < b.file ? -1 : 1));
}

/**
 * The entries each comment counts for, none for an unlisted line. A line inside
 * a range belongs to that entry, so a false alarm next to a problem is not a
 * find. On a line of several problems it hits each of them, and counted picks
 * the one it counts for. The further lines of an entry count as inside it. A
 * comment that hits nothing may be one line off a problem or an extra, but never
 * becomes a false alarm because of a neighbour.
 */
export function match(comments: Comment[], key: Entry[]): Entry[][] {
	const byKind = KINDS.flatMap((kind) => key.filter((e) => e.kind === kind));
	const near = (c: Comment, e: Entry): boolean => e.file === c.file && c.line >= e.from - 1 && c.line <= e.to + 1;
	return comments.map((c) => {
		const listed = byKind.filter((e) => lists(e, c.file, c.line));
		if (listed[0]?.kind === "problem") return listed.filter((e) => e.kind === "problem");
		const one = listed[0] ?? byKind.find((e) => (e.kind === "problem" || e.kind === "extra") && near(c, e));
		return one === undefined ? [] : [one];
	});
}

/**
 * The problems that count as found. A comment counts for one problem, because
 * nobody knows which ones a comment on a shared line names. Comments that can
 * mean only one problem come first. The others count for a problem that is not
 * found yet, if possible one with the line in its heading.
 */
export function counted(comments: Comment[], matched: Entry[][]): Set<Entry> {
	const found = new Set(matched.filter((m) => m.length === 1 && m[0]!.kind === "problem").flat());
	for (const [i, { file, line }] of comments.entries()) {
		const open = matched[i]!.length > 1 ? matched[i]!.filter((e) => !found.has(e)) : [];
		const one = open.find((e) => e.file === file && line >= e.from && line <= e.to) ?? open[0];
		if (one !== undefined) found.add(one);
	}
	return found;
}

/** The note below a comment on a line of several problems, or "". */
export function sharedNote(problems: number): string {
	if (problems < 2) return "";
	if (problems === 2) return "this line belongs to two problems; check that your comment names both";
	return `this line belongs to ${problems} problems; check that your comment names them all`;
}

/** Whether every comment on the entry is on a line shared with another problem, so nobody knows which was meant. */
function isUnsure(e: Entry, matched: Entry[][]): boolean {
	const hits = matched.filter((m) => m.includes(e));
	return hits.length > 0 && hits.every((m) => m.length > 1);
}

/** The lines that a problem shares with a fine entry. A false alarm there would count as a find. */
export function clashes(key: Entry[]): string[] {
	const problems = key.filter((e) => e.kind === "problem");
	const fine = key.filter((e) => e.kind === "fine");
	return problems.flatMap((p) =>
		fine.flatMap((f) =>
			placesOf(f)
				.filter((at) => lists(p, at.file, at.line))
				.map((at) => `${at.file}:${at.line} belongs to the problem at ${where(p)} and to the fine entry at ${where(f)}`),
		),
	);
}

/**
 * What is wrong with the lines that the entries name. length holds the number
 * of lines of each file after the change, and changed the files that
 * change.diff shows: a learner can comment on no other.
 */
export function misplaced(key: Entry[], length: ReadonlyMap<string, number>, changed: string[]): string[] {
	return key.flatMap((e) => {
		const out = new Set<string>();
		if (e.to < e.from) out.add(`${where(e)}: the range ends before it starts`);
		for (const { file, line } of placesOf(e)) {
			const last = length.get(file);
			if (last === undefined) out.add(`${where(e)}: there is no ${file} in testdata/after`);
			else if (!changed.includes(file)) out.add(`${where(e)}: change.diff leaves out ${file}, because it did not change`);
			else if (line < 1 || line > last) out.add(`${where(e)}: there is no line ${file}:${line}, the file has ${last} lines`);
		}
		return [...out];
	});
}

export interface Progress {
	/** The first submitted comments; undefined until then. */
	comments: Comment[] | undefined;
	lessons: Map<string, string>;
}

const span = (file: string, from: number, to: number): string => `${file}:${from}${to === from ? "" : `-${to}`}`;
/** The heading of the entry in KEY.md. */
const where = (e: Entry): string => span(e.file, e.from, e.to);

/** The heading together with the lines below also that touch it, so that feedback shows the whole range. */
export function covers(e: Entry): string {
	let { from, to } = e;
	while (lists(e, e.file, from - 1)) from--;
	while (lists(e, e.file, to + 1)) to++;
	return span(e.file, from, to);
}
const write = (c: Comment): string => `${c.file}:${c.line} ${c.text}`;

/** Entries the learner got wrong: a problem without a comment, or a comment on a fine one. */
function missedEntries(comments: Comment[], key: Entry[]): Entry[] {
	const hit = new Set(match(comments, key).flat());
	return key.filter((e) => (e.kind === "problem" && !hit.has(e)) || (e.kind === "fine" && hit.has(e)));
}

const isSubmitted = (doc: string): boolean => submitted({ question: SUBMIT, answer: (bodyOf(parts(doc).parts, SUBMIT) ?? []).join("\n") });

/** What the learner did with an entry, for its heading in the reveal. */
function resultOf(e: Entry, hit: boolean, found: boolean): string {
	switch (e.kind) {
		case "problem":
			if (found) return "a problem you found";
			return hit ? "a problem to check yourself: does your comment name it?" : "a problem you did not mention";
		case "extra":
			return hit ? "a good find beyond the planted problems" : "worth knowing";
		case "fine":
			return hit ? "a false alarm: this is fine" : "fine, and you left it alone";
		case "style":
			return hit ? "not worth a comment" : "a matter of style, and you left it out";
	}
}

/** Every entry with the comments that hit it, then the rest, and the score last, where it stays on the screen. */
function reveal(comments: Comment[], key: Entry[]): string[] {
	const matched = match(comments, key);
	const hit = new Set(matched.flat());
	const found = counted(comments, matched);
	const wrote = (e: Entry): string[] =>
		comments.flatMap((c, i) => {
			if (!matched[i]!.includes(e)) return [];
			const note = sharedNote(matched[i]!.length);
			return [`  You wrote: ${write(c)}`, ...(note === "" ? [] : [`  ${note}`])];
		});
	const out = key.map((e) =>
		[`${covers(e)}${e.cue === "" ? "" : ` (${e.cue})`}: ${resultOf(e, hit.has(e), found.has(e))}`, ...wrote(e), indent(e.text)].join("\n"),
	);
	const unlisted = comments.filter((_, i) => matched[i]!.length === 0).map((c) => `  You wrote: ${write(c)}`);
	if (unlisted.length > 0) out.push(["The author planted nothing here. Check it again: it may be a real find.", ...unlisted].join("\n"));
	const problems = key.filter((e) => e.kind === "problem");
	const check = problems.filter((e) => hit.has(e) && !found.has(e)).length;
	const alarms = key.filter((e) => e.kind === "fine" && hit.has(e)).length;
	const score = [
		`You found ${found.size} of ${problems.length} planted problems${check === 0 ? "" : `, ${check} to check`}, with ${alarms} false alarm${alarms === 1 ? "" : "s"}.`,
		"The runner matches lines, not sentences. Compare what you wrote with each explanation: the right line for the wrong reason is still a miss.",
	];
	if (check > 0) {
		score.push(
			"To check: a comment on a line of several problems counts for one of them. If yours names more of them, count those as found too. One that it does not name is still a miss.",
		);
	}
	// A comment on a line that also attracts another remark may still have meant the problem.
	const nearby = [...hit].some((e) => e.kind === "fine" || e.kind === "extra");
	if (nearby && found.size + check < problems.length)
		score.push("If you meant a problem that is listed as not mentioned, count it as found.");
	return [...out, score.join("\n")];
}

export const review: Gate<Progress> = {
	folder: "reviews",

	parse(saved) {
		const all = parts(saved).parts;
		const comments = bodyOf(all, COMMENTS)
			?.map(parseComment)
			.filter((c) => c !== undefined);
		return { comments, lessons: lessonsIn(all) };
	},

	format: ({ comments, lessons }) =>
		comments === undefined ? "" : `## ${COMMENTS}\n${comments.map((c) => `${write(c)}\n`).join("")}\n${formatLessons(lessons)}`,

	advance(docs, saved) {
		let { comments } = saved;
		if (comments === undefined) {
			const now = readComments(docs.doc, docs.change);
			if (!isSubmitted(docs.doc) || now.problems.length > 0) return saved;
			comments = now.comments;
		}
		const missed = missedEntries(comments, parseKey(docs.key)).map((e) => e.cue);
		return { comments, lessons: keepLessons(missed, saved.lessons, lessonsIn(parts(docs.doc).parts)) };
	},

	// A fine range nobody commented on says nothing about the learner, so it is
	// not counted. Nor is a problem found only through a shared line: which one was
	// meant is unknown, so the drill still asks for its cue. Misses go last: a cue that was caught and missed is due now.
	outcomes(docs, before, after): Outcome[] {
		if (before.comments !== undefined || after.comments === undefined) return [];
		const key = parseKey(docs.key);
		const missed = missedEntries(after.comments, key);
		const matched = match(after.comments, key);
		const caught = key.filter((e) => e.kind === "problem" && !missed.includes(e) && !isUnsure(e, matched));
		return [...caught.map((e) => ({ cue: e.cue, caught: true })), ...missed.map((e) => ({ cue: e.cue, caught: false }))];
	},

	judge(docs, _before, after) {
		const now = readComments(docs.doc, docs.change);
		if (after.comments === undefined) {
			const out = [
				`Read the pull request in REVIEW.md and its change.diff. Under "## ${COMMENTS}" write one line per comment: file:line sentence.\nWrite yes under the last heading to submit; your first submission counts.`,
			];
			if (now.comments.length > 0) out.push(`${now.comments.length} comment${now.comments.length === 1 ? "" : "s"} so far.`);
			if (now.problems.length > 0) {
				out.push(
					`${isSubmitted(docs.doc) ? "Not submitted. " : ""}Fix these lines first:\n${now.problems.map((p) => `  - ${p}`).join("\n")}`,
				);
			}
			return { done: false, missed: [], report: out.join("\n\n"), answered: false };
		}
		const key = parseKey(docs.key);
		const missed = [...new Set(missedEntries(after.comments, key).map((e) => e.cue))];
		const out = reveal(after.comments, key);
		if (commentLines(docs.doc).length !== after.comments.length || now.comments.some((c, i) => write(c) !== write(after.comments![i]!))) {
			out.push("Your comments were edited after you submitted them; the first ones, shown above, count.");
		}
		const waiting = waitingFor(missed, after.lessons, "REVIEW.md", docs.doc);
		if (waiting !== "") out.push(waiting);
		const progress = waiting === "" ? undefined : "Next time lines";
		return { done: waiting === "", missed, report: out.join("\n\n"), answered: true, progress };
	},
};
