// Gate 12: CHOOSE.md. Once the tests pass the runner shows two designs, A
// and B, which of compare/a and compare/b is which is random and kept. The
// exercise is done when CHOOSE.md is answered; then it shows how each design
// coped with the coming change, and the author's reasoning.
import { join } from "node:path";
import { compareFiles, describe, diff } from "./diff.ts";
import { inRepo, nameOf, readOptional, readSources, STATE, solutionOf } from "./paths.ts";
import { readState, writeState } from "./state.ts";
import { indent, lines, SUBMIT, sections, unanswered } from "./text.ts";

/** The letter an answer starts with, "A" or "B", or "" when it is neither. */
export function pick(answer: string): string {
	const word = answer.trim().split(/\s+/)[0] ?? "";
	const letter = word.replace(/[^\p{L}]/gu, "").toUpperCase();
	return letter === "A" || letter === "B" ? letter : "";
}

export interface Status {
	open: string[];
	/** The first answer starts with neither A nor B. */
	badPick: boolean;
}

export function status(doc: string): Status {
	const first = sections(doc)[0];
	return { open: unanswered(doc), badPick: first !== undefined && first.answer !== "" && pick(first.answer) === "" };
}

export const ready = (s: Status): boolean => s.open.length === 0 && !s.badPick;

/** Which compare/ directory shows as A and which as B. */
export type Order = ["a", "b"] | ["b", "a"];

export interface Record {
	order: Order;
	/** The first CHOOSE.md that was ready; "" until then. */
	first: string;
}

export function parseRecord(text: string): Record {
	const [head = "", ...rest] = lines(text);
	const order = head.replace(/^order: /, "");
	if (order !== "ab" && order !== "ba") throw new Error(`choice record starts with "${head}", want "order: ab" or "order: ba"`);
	return { order: order === "ab" ? ["a", "b"] : ["b", "a"], first: rest.join("\n") };
}

export const formatRecord = (r: Record): string => `order: ${r.order.join("")}\n${r.first}`;

/** Replaces {a} and {b} with the labels the learner saw. */
export const relabel = (text: string, order: Order): string =>
	text.replaceAll("{a}", order[0] === "a" ? "A" : "B").replaceAll("{b}", order[0] === "b" ? "A" : "B");

type Sources = ReadonlyMap<string, string>;

/**
 * The two designs. A file that is the same in both comes first and once, or
 * only by name when the learner has the same one in dir.
 */
export function showVersions(a: Sources, b: Sources, mine: Sources, dir: string): string[] {
	const shared = [...a].filter(([f, text]) => b.get(f) === text);
	const version = (label: string, own: Sources, other: Sources): string[] => [
		`\n=== ${label}`,
		...[...own]
			.filter(([f, text]) => other.get(f) !== text)
			.map(([f, text]) => `\n--- ${f}${other.has(f) ? "" : ` (only in ${label})`}\n${text.trimEnd()}`),
	];
	return [
		...(shared.length > 0 ? ["\n=== The same in A and B"] : []),
		...shared.map(([f, text]) => (mine.get(f) === text ? `\n--- ${f} (the same as yours in ${dir})` : `\n--- ${f}\n${text.trimEnd()}`)),
		...version("A", a, b),
		...version("B", b, a),
	];
}

export interface Judging {
	ready: boolean;
	/** What to print under the result. */
	report: string;
}

/**
 * Reads CHOOSE.md of a passing exercise. With keep, the A/B order and the
 * first ready answers are saved in the state dir and the designs shown.
 */
export async function judge(dir: string, keep: boolean): Promise<Judging | undefined> {
	const doc = await readOptional(join(dir, "CHOOSE.md"));
	if (doc === undefined) return undefined;
	const st = status(doc);
	if (!keep) return { ready: ready(st), report: "" };

	const file = `${nameOf(dir)}.md`;
	const saved = await readState("choices", file);
	let rec: Record = saved === undefined ? { order: Math.random() < 0.5 ? ["a", "b"] : ["b", "a"], first: "" } : parseRecord(saved);
	if (rec.first.trim() === "" && ready(st)) rec = { ...rec, first: doc };
	if (saved === undefined || rec.first === doc) await writeState(formatRecord(rec), "choices", file);

	const cmp = join(solutionOf(dir), "compare");
	const out: string[] = [];
	if (rec.first.trim() === "") {
		out.push("Your tests pass. These two versions pass the same tests.");
		const [a, b] = [await readSources(join(cmp, rec.order[0])), await readSources(join(cmp, rec.order[1]))];
		out.push(...showVersions(a, b, await readSources(dir), inRepo(dir)));
		out.push("\nAnswer the questions in CHOOSE.md. Start the first answer with A or B.");
		if (st.badPick) out.push("The first answer does not start with A or B yet.");
		for (const q of st.open) out.push(`  - ${q}`);
		return { ready: false, report: out.join("\n") };
	}

	const [choice, ...why] = sections(rec.first);
	out.push(`You chose ${pick(choice?.answer ?? "")} (kept in ${inRepo(join(STATE, "choices"))}/):`);
	for (const s of why.filter((s) => s.question !== SUBMIT)) out.push(`  ${s.question}\n${indent(s.answer)}`);
	const change = await readOptional(join(cmp, "change.md"));
	if (change !== undefined) out.push(`\nThe change:\n\n${change.trimEnd()}`);
	for (const [i, d] of rec.order.entries()) {
		const before = await readSources(join(cmp, d));
		const after = await readSources(join(cmp, `${d}_changed`));
		out.push(`\n${"AB"[i]} needed ${describe(compareFiles(before, after))}:`);
		for (const [f, text] of after) for (const l of diff(before.get(f) ?? "", text)) out.push(`    ${l}`);
	}
	const reasoning = await readOptional(join(cmp, "reasoning.md"));
	if (reasoning !== undefined) out.push(`\nWhat the author thinks:\n\n${relabel(reasoning.trimEnd(), rec.order)}`);
	return { ready: true, report: out.join("\n") };
}
