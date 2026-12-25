// What the parsers of the document exercises skip or misread. A learner is not
// stopped by every typo of the author, so `verify judgement` looks for them here.
import { NEXT_TIME } from "./cues.ts";
import { CAUSE, MOVE_LABELS, MOVES_MAX } from "./first.ts";
import type { DocumentFile } from "./paths.ts";
import { COMMENTS, KINDS, parseAlso } from "./review.ts";
import { isFence, lines, SUBMIT } from "./text.ts";
import { ANSWER_LABELS, VERDICTS } from "./triage.ts";

interface Line {
	n: number;
	text: string;
	/** A fence, or a line inside one. */
	code: boolean;
}

interface Numbered {
	heading: string;
	n: number;
	body: Line[];
}

const quote = (text: string): string => JSON.stringify(text);

/** Splits a document as parts() does and keeps the line numbers. */
function numbered(doc: string, file: string): { sections: Numbered[]; problems: string[] } {
	const sections: Numbered[] = [];
	const problems: string[] = [];
	let fence = 0;
	let title = false;
	for (const [i, text] of lines(doc).entries()) {
		const n = i + 1;
		const code = isFence(text) || fence > 0;
		if (isFence(text)) fence = fence > 0 ? 0 : n;
		if (!code && text.startsWith("## ")) {
			const heading = text.slice(3).trim();
			if (sections.some((s) => s.heading === heading)) problems.push(`${file}:${n}: the heading ${quote(heading)} is there twice`);
			sections.push({ heading, n, body: [] });
			continue;
		}
		if (!code && /^ {0,3}(?:##|# )/.test(text)) {
			if (!title && sections.length === 0 && text.startsWith("# ")) {
				title = true;
				continue;
			}
			problems.push(`${file}:${n}: ${quote(text)} is not read as a heading, which starts with "## "`);
		}
		sections.at(-1)?.body.push({ n, text, code });
	}
	if (fence > 0) problems.push(`${file}:${fence}: this \`\`\` fence is not closed, so no heading below it is read`);
	return { sections, problems };
}

/** The fields below a heading of KEY.md, and what is wrong with the heading. */
function shapeOf(heading: string, file: DocumentFile): { fields: string[]; verdicts?: readonly string[]; problem?: string } {
	const bad = (ok: boolean, want: string): string | undefined => (ok ? undefined : `the heading ${quote(heading)} is not ${want}`);
	if (file === "REVIEW.md")
		return { fields: ["kind", "also", "cue"], problem: bad(/^[^\s:`]+:\d+(?:-\d+)?$/.test(heading), "file:line or file:line-line") };
	if (file === "TRIAGE.md")
		return { fields: ["verdict", "cue"], verdicts: VERDICTS, problem: bad(/^[1-9]\d*$/.test(heading), "a case number") };
	if (/^cause [1-9]$/.test(heading)) return { fields: ["verdict"], verdicts: ["right", "wrong"] };
	if (heading === "order") return { fields: ["moves", "cue"] };
	return { fields: ["cost"], problem: bad(/^[a-z]$/.test(heading), 'a check letter, "cause N" or "order"') };
}

const orList = (words: readonly string[]): string => `${words.slice(0, -1).join(", ")} or ${words.at(-1)}`;

function valueProblems(name: string, value: string, verdicts: readonly string[]): string[] {
	if (value === "") return [`${name} is empty`];
	switch (name) {
		case "also":
			return parseAlso(value, "").bad.map((part) => `also has ${quote(part)}, want lines such as 50, 61-63, other.ts:31-32`);
		case "moves":
			return value
				.split(",")
				.map((part) => part.trim())
				.filter((part) => !/^[a-z]$/.test(part))
				.map((part) => `moves has ${quote(part)}, want check letters such as b, d`);
		case "kind":
			return (KINDS as readonly string[]).includes(value) ? [] : [`kind is ${quote(value)}, want ${orList(KINDS)}`];
		case "verdict":
			return verdicts.includes(value) ? [] : [`verdict is ${quote(value)}, want ${orList(verdicts)}`];
		case "cue":
			return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) ? [] : [`cue is ${quote(value)}, want one cue such as weak-test`];
		default:
			return [];
	}
}

const LOOSE_FIELD = /^\s*(?:kind|also|cue|verdict|cost|moves|sure)\s*:/i;
const FIRST_FIELD = /^(?:[A-Za-z]+:(?:\s|$)|(?:kind|also|cue|verdict|cost|moves|sure)\b)/;

/** Every place in a KEY.md that the parsers skip or misread; file is the document it belongs to. */
export function unreadableKey(doc: string, file: DocumentFile): string[] {
	const { sections, problems } = numbered(doc, "KEY.md");
	for (const { heading, n, body } of sections) {
		const add = (at: number, text: string): number => problems.push(`KEY.md:${at}: ${text}`);
		const { fields, verdicts = [], problem } = shapeOf(heading, file);
		if (problem !== undefined) add(n, problem);
		const seen = new Set<string>();
		let top = true;
		let first = true;
		for (const l of body) {
			if (l.text.trim() === "") continue;
			const m = top && !l.code ? /^([a-z]+): *(.*)$/.exec(l.text) : null;
			if (m !== null && fields.includes(m[1]!)) {
				const name = m[1]!;
				if (seen.has(name)) add(l.n, `${name} is there twice`);
				seen.add(name);
				for (const p of valueProblems(name, m[2]!.trim(), verdicts)) add(l.n, p);
				continue;
			}
			top = false;
			if (!l.code && (LOOSE_FIELD.test(l.text) || (first && FIRST_FIELD.test(l.text)))) {
				add(l.n, `${quote(l.text)} is read as text. The fields here are ${fields.join(", ")}, right below the heading`);
			} else first = false;
		}
		for (const name of ["kind", "verdict"]) {
			if (fields.includes(name) && !seen.has(name)) add(n, `there is no ${name} below ${quote(heading)}`);
		}
	}
	return problems;
}

const NEEDED: Record<DocumentFile, readonly string[]> = {
	"TRIAGE.md": [],
	"REVIEW.md": [COMMENTS, NEXT_TIME, SUBMIT],
	"FIRST.md": [...Array.from({ length: MOVES_MAX }, (_, i) => `Move ${i + 1}`), CAUSE, NEXT_TIME],
};

function labelsOf(heading: string, file: DocumentFile): readonly string[] {
	if (file === "TRIAGE.md" && heading !== NEXT_TIME) return ANSWER_LABELS;
	if (file === "FIRST.md" && heading.startsWith("Move ")) return MOVE_LABELS;
	return file === "FIRST.md" && heading === CAUSE ? [CAUSE] : [];
}

/** Every place in a document exercise that the parsers skip. A drill has no answer lines. */
export function unreadableDoc(doc: string, file: DocumentFile, drill: boolean): string[] {
	const { sections, problems } = numbered(doc, file);
	const needed = NEEDED[file];
	for (const { heading, n, body } of sections) {
		const known = file === "TRIAGE.md" ? heading === NEXT_TIME || /^\d+\. .+$/.test(heading) : needed.includes(heading);
		if (!known) {
			const want = file === "TRIAGE.md" ? 'a case, such as "1. A title"' : `one of ${needed.join(", ")}`;
			problems.push(`${file}:${n}: the heading ${quote(heading)} is not ${want}`);
			continue;
		}
		for (const label of drill ? [] : labelsOf(heading, file)) {
			if (!body.some((l) => !l.code && l.text.startsWith(`${label}:`)))
				problems.push(`${file}:${n}: there is no line "${label}:" below ${quote(heading)}`);
		}
	}
	for (const h of needed) if (!sections.some((s) => s.heading === h)) problems.push(`${file}: the heading ${quote(h)} is missing`);
	return problems;
}
