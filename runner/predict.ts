// Gate 1: PREDICT.md. The tests do not run until every question has an
// answer; the first answers are kept so the result can be shown next to them.
import { join } from "node:path";
import { nameOf, readOptional } from "./paths.ts";
import { readState, writeState } from "./state.ts";
import { unanswered } from "./text.ts";

export interface Prediction {
	/** Questions still open; empty when the learner may run the tests. */
	open: string[];
	/** The first answered PREDICT.md, kept in the state dir. */
	kept: string | undefined;
}

/** undefined when the exercise has no PREDICT.md. */
export async function readPrediction(dir: string, keep: boolean): Promise<Prediction | undefined> {
	const doc = await readOptional(join(dir, "PREDICT.md"));
	if (doc === undefined) return undefined;
	const open = unanswered(doc);
	let kept = await readState("predictions", `${nameOf(dir)}.md`);
	if (open.length === 0 && kept === undefined && keep) {
		await writeState(doc, "predictions", `${nameOf(dir)}.md`);
		kept = doc;
	}
	return { open, kept };
}
