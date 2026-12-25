// `hint <name>` shows one more section of solutions/<name>/HINTS.md each time.
import { join } from "node:path";
import { label } from "./pack.ts";
import { inRepo, ROOT, readOptional } from "./paths.ts";
import { readState, writeState } from "./state.ts";
import { indent, type Section, sections } from "./text.ts";

export async function hintsOf(name: string): Promise<Section[]> {
	const doc = await readOptional(join(ROOT, "solutions", ...name.split("/"), "HINTS.md"));
	return doc === undefined ? [] : sections(doc);
}

const shownOf = async (name: string): Promise<number> => Number((await readState("hints", name))?.trim() ?? 0) || 0;

/** Shows the hints seen so far plus one more, and remembers the count. */
export async function hint(name: string): Promise<string> {
	const all = await hintsOf(name);
	if (all.length === 0) throw new Error(`${name} has no hints`);
	const n = Math.min((await shownOf(name)) + 1, all.length);
	await writeState(`${n}\n`, "hints", name);
	const out = all.slice(0, n).map((h, i) => `Hint ${i + 1} of ${all.length}: ${h.question}\n${indent(h.answer)}\n`);
	out.push(
		n < all.length
			? "Still stuck? Run the same command for the next hint."
			: `That was the last hint. The reference answer is in ${inRepo(join(ROOT, "solutions", ...name.split("/")))}/.`,
	);
	return out.join("\n");
}

/** A one-line nudge towards `hint`, or "" when there is nothing left to show. */
export async function hintLine(name: string): Promise<string> {
	const all = await hintsOf(name);
	const shown = await shownOf(name);
	if (all.length === 0 || shown >= all.length) return "";
	return `Stuck? npm run hint -- ${label(name)} (${shown} of ${all.length} shown)`;
}

/** Problems with a HINTS.md: it needs 2 to 4 sections, each with text. */
export function hintProblems(doc: string | undefined): string[] {
	if (doc === undefined) return ["no HINTS.md"];
	const all = sections(doc);
	const problems: string[] = [];
	if (all.length < 2 || all.length > 4) problems.push(`${all.length} hint sections, want 2 to 4`);
	for (const s of all) if (s.answer === "") problems.push(`hint "${s.question}" is empty`);
	return problems;
}
