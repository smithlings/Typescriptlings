// Gates 13 to 15 share one flow: read the document, lock what is ready,
// keep the first answers in the state dir, count the cues, and report. Each
// gate supplies the pure part.
import { join } from "node:path";
import { type Outcome, recordCues } from "./cues.ts";
import { first } from "./first.ts";
import { documentOf, nameOf, ROOT, readOptional, solutionOf } from "./paths.ts";
import { review } from "./review.ts";
import { readState, writeState } from "./state.ts";
import { triage } from "./triage.ts";

/**
 * Whose answers count. "lock": the document's, kept from now on (watch, run).
 * "saved": only those already kept, so list never locks an answer whose
 * explanation nobody sees. "alone": the document's, ignoring the state dir (solutions).
 */
export type Mode = "lock" | "saved" | "alone";

export interface Docs {
	/** TRIAGE.md, REVIEW.md or FIRST.md. */
	doc: string;
	/** KEY.md. */
	key: string;
	/** change.diff; "" except in a review. */
	change: string;
}

export interface Judgement {
	done: boolean;
	/** The missed cues, each once. */
	missed: string[];
	report: string;
	/** What is left is the learner's own Next time lines, where a hint cannot help. */
	answered: boolean;
	/** How far the learner is, such as "case 3 of 10"; undefined when nothing is locked or all is done. */
	progress?: string;
}

/** The pure part of one gate. P is what the runner has locked so far. */
export interface Gate<P extends { lessons: Map<string, string> }> {
	/** Directory in the state dir. */
	folder: string;
	/** Reads what format wrote; "" gives the empty progress. */
	parse(saved: string): P;
	format(progress: P): string;
	/** Locks every answer in the document that is ready. */
	advance(docs: Docs, saved: P): P;
	/** The cue results that locking from before to after decided. */
	outcomes(docs: Docs, before: P, after: P): Outcome[];
	judge(docs: Docs, before: P, after: P): Judgement;
}

async function run<P extends { lessons: Map<string, string> }>(
	gate: Gate<P>,
	docs: Docs,
	name: string,
	mode: Mode,
): Promise<Judgement & { justFinished: boolean }> {
	const path = [gate.folder, ...`${name}.md`.split("/")];
	const before = gate.parse(mode === "alone" ? "" : ((await readState(...path)) ?? ""));
	const once = mode === "saved" ? before : gate.advance(docs, before);
	// A solution is read in one go, but its cause only counts after a run that showed a result.
	const after = mode === "alone" ? gate.advance(docs, once) : once;
	if (mode === "lock" && gate.format(after) !== gate.format(before)) {
		await writeState(gate.format(after), ...path);
		await recordCues(gate.outcomes(docs, before, after), after.lessons);
	}
	const now = gate.judge(docs, before, after);
	return { ...now, justFinished: mode === "lock" && now.done && !gate.judge(docs, before, before).done };
}

/** Judges the document exercise in dir. */
export async function judgeDocument(dir: string, mode: Mode): Promise<Judgement & { justFinished: boolean }> {
	const file = await documentOf(dir);
	if (file === undefined) throw new Error(`${nameOf(dir)} has no exercise document`);
	const key = await readOptional(join(solutionOf(dir), "KEY.md"));
	if (key === undefined) throw new Error(`${nameOf(dir)} has no KEY.md in ${ROOT}/solutions`);
	const docs: Docs = {
		doc: (await readOptional(join(dir, file))) ?? "",
		key,
		change: (await readOptional(join(dir, "change.diff"))) ?? "",
	};
	switch (file) {
		case "TRIAGE.md":
			return run(triage, docs, nameOf(dir), mode);
		case "REVIEW.md":
			return run(review, docs, nameOf(dir), mode);
		case "FIRST.md":
			return run(first, docs, nameOf(dir), mode);
	}
}
