// Small text helpers shared by the gates. Every file may arrive with CRLF
// line endings on Windows, so all splitting goes through lines().

/** Splits text into lines, accepting \n and \r\n, without a trailing empty line. */
export function lines(text: string): string[] {
	if (text === "") return [];
	return text.replace(/\r?\n$/, "").split(/\r?\n/);
}

export interface Section {
	question: string;
	/** Trimmed; empty when unanswered. */
	answer: string;
}

/** Splits a markdown file into its `## ` sections. Text before the first one is ignored. */
export function sections(doc: string): Section[] {
	const out: Section[] = [];
	let body: string[] = [];
	const flush = (): void => {
		const last = out.at(-1);
		if (last !== undefined) last.answer = body.join("\n").trim();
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

export const SUBMIT = "Ready? Write yes below once your answers are final.";

/** The section is the Ready? question and its answer contains the word yes. */
export const submitted = (s: Section): boolean => s.question === SUBMIT && /\byes\b/i.test(s.answer);

/**
 * The questions of a PREDICT.md or CHOOSE.md still open: every section needs
 * an answer, and the last one needs the word yes.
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
