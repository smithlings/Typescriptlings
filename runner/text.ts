// Small text helpers shared by the gates. Every file may arrive with CRLF
// line endings on Windows, so all splitting goes through lines().

/** Splits text into lines, accepting \n and \r\n, without a trailing empty line. */
export function lines(text: string): string[] {
	if (text === "") return [];
	return text.replace(/\r?\n$/, "").split(/\r?\n/);
}

export interface Section {
	question: string;
	/** As block() returns it; empty when unanswered. */
	answer: string;
}

/**
 * The text without the blank lines around it. The first line keeps its
 * indentation: a log or a table that is shown to the learner may start there.
 */
export const block = (text: string): string => text.trimEnd().replace(/^(?:[^\S\n]*\n)+/, "");

/** Splits a markdown file into its `## ` sections. Text before the first one is ignored. */
export function sections(doc: string): Section[] {
	const out: Section[] = [];
	let body: string[] = [];
	const flush = (): void => {
		const last = out.at(-1);
		if (last !== undefined) last.answer = block(body.join("\n"));
		body = [];
	};
	for (const line of lines(doc)) {
		if (line.startsWith("## ")) {
			flush();
			out.push({ question: line.slice(3).trim(), answer: "" });
		} else if (out.length > 0) {
			body.push(line);
		}
	}
	flush();
	return out;
}

export interface Part {
	heading: string;
	/** The raw lines under the heading. */
	body: string[];
}

export const isFence = (line: string): boolean => line.trimStart().startsWith("```");

/**
 * Splits a document exercise at its `## ` headings, keeping the raw lines.
 * Unlike sections(), a `## ` inside a ``` fence is code, not a heading.
 */
export function parts(doc: string): { intro: string[]; parts: Part[] } {
	const intro: string[] = [];
	const out: Part[] = [];
	let fenced = false;
	for (const line of lines(doc)) {
		if (isFence(line)) fenced = !fenced;
		if (!fenced && line.startsWith("## ")) out.push({ heading: line.slice(3).trim(), body: [] });
		else (out.at(-1)?.body ?? intro).push(line);
	}
	return { intro, parts: out };
}

/** The body of the part with this heading, ignoring case, or undefined when there is none. */
export const bodyOf = (all: Part[], heading: string): string[] | undefined =>
	all.find((p) => p.heading.toLowerCase() === heading.toLowerCase())?.body;

/** Reads `Label: text` at the start of a line, for one of the given labels in any case. */
export function labelled<L extends string>(line: string, labels: readonly L[]): { label: L; text: string } | undefined {
	const at = line.indexOf(":");
	const label = labels.find((l) => l.toLowerCase() === line.slice(0, Math.max(at, 0)).trim().toLowerCase());
	return label === undefined ? undefined : { label, text: line.slice(at + 1).trim() };
}

/**
 * Splits a body at its first `Label:` line outside a fence. A value runs on
 * until the next label, so a learner may write several lines; it comes back as one.
 */
export function fields<L extends string>(body: string[], labels: readonly L[]): { before: string[]; values: Map<L, string> } {
	const before: string[] = [];
	const values = new Map<L, string>();
	let current: L | undefined;
	let fenced = false;
	for (const line of body) {
		if (current === undefined && isFence(line)) fenced = !fenced;
		const found = fenced ? undefined : labelled(line, labels);
		if (found !== undefined) {
			current = found.label;
			values.set(current, found.text);
		} else if (current === undefined) before.push(line);
		else values.set(current, `${values.get(current)} ${line.trim()}`.trim());
	}
	return { before, values };
}

/** A KEY.md section: the `name: value` lines on top, then free text. */
export function keyed<L extends string>(body: string[], labels: readonly L[]): { values: Map<L, string>; text: string } {
	const values = new Map<L, string>();
	let i = 0;
	for (; i < body.length; i++) {
		if (body[i]!.trim() === "") continue;
		const found = labelled(body[i]!, labels);
		if (found === undefined) break;
		values.set(found.label, found.text);
	}
	const text = block(
		body
			.slice(i)
			.join("\n")
			.replace(/^explanation:[ \t]*/i, ""),
	);
	return { values, text };
}

/** A one-word answer without the full stop, bracket or markup a learner may put around it. */
export const plain = (text: string): string => text.replace(/^[\s*`(]+|[\s*`).]+$/g, "").toLowerCase();

export const SUBMIT = "Ready? Write yes below once your answers are final.";

/** The section is the Ready? question and its answer is yes, and nothing else: "not yet, yes tomorrow" must not lock anything. */
export const submitted = (s: Section): boolean => s.question === SUBMIT && plain(s.answer) === "yes";

/**
 * The questions of a PREDICT.md or CHOOSE.md still open: every section needs
 * an answer, and the last one needs a yes.
 */
export function unanswered(doc: string): string[] {
	const all = sections(doc);
	const open = all.filter((s, i) => (i === all.length - 1 ? !submitted(s) : s.answer === "")).map((s) => s.question);
	if (all.length === 0) open.push(SUBMIT);
	return open;
}

export const indent = (text: string, by = "    "): string =>
	lines(text)
		.map((l) => (l === "" ? l : by + l))
		.join("\n");
