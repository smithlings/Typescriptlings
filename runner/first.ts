// Gate 15: FIRST.md. A symptom, checks that each cost something, and
// possible causes. A move locks when the learner has written what they expect
// and which check they run; the runner then prints what that check shows.
import { formatLessons, keepLessons, lessonsIn, type Outcome, waitingFor } from "./cues.ts";
import type { Gate } from "./documents.ts";
import { bodyOf, fields, indent, keyed, labelled, parts, plain } from "./text.ts";

export const MOVES_MAX = 5;
export const MOVE_LABELS = ["Expect", "Check"] as const;
export const CAUSE = "Cause";

export interface Move {
	expect: string;
	/** Lower case. */
	check: string;
}

export interface FirstDoc {
	/** Letter to text, from the Checks: list. */
	checks: Map<string, string>;
	/** Digit to text, from the Causes: list. */
	causes: Map<string, string>;
	/** `## Move 1` ... in order, until one is missing. */
	moves: Move[];
	cause: string;
}

export interface FirstKey {
	checks: Map<string, { cost: string; text: string }>;
	causes: Map<string, { right: boolean; text: string }>;
	order: { moves: string[]; cue: string; text: string };
}

export function parseFirst(doc: string): FirstDoc {
	const { intro, parts: all } = parts(doc);
	const checks = new Map<string, string>();
	const causes = new Map<string, string>();
	let list: Map<string, string> | undefined;
	let last: string | undefined;
	for (const line of intro) {
		const start = labelled(line, ["Checks", "Causes"]);
		const item = /^\s*(?:[-*]\s+)?([a-z]|\d)\.\s+(\S.*)$/i.exec(line);
		if (start !== undefined) {
			list = start.label === "Checks" ? checks : causes;
			last = undefined;
		} else if (list !== undefined && item !== null) {
			last = item[1]!.toLowerCase();
			list.set(last, item[2]!.trim());
		} else if (line.trim() === "") {
			// The paragraph after a list is not part of its last item.
			last = undefined;
		} else if (list !== undefined && last !== undefined) {
			list.set(last, `${list.get(last)} ${line.trim()}`);
		}
	}
	const moves: Move[] = [];
	for (let n = 1; n <= MOVES_MAX; n++) {
		const body = bodyOf(all, `Move ${n}`);
		if (body === undefined) break;
		const { values } = fields(body, MOVE_LABELS);
		moves.push({ expect: values.get("Expect") ?? "", check: plain(values.get("Check") ?? "") });
	}
	const cause = plain(fields(bodyOf(all, CAUSE) ?? [], [CAUSE]).values.get(CAUSE) ?? "");
	return { checks, causes, moves, cause };
}

export function parseKey(key: string): FirstKey {
	const out: FirstKey = { checks: new Map(), causes: new Map(), order: { moves: [], cue: "", text: "" } };
	for (const { heading, body } of parts(key).parts) {
		const cause = /^cause (\d)$/i.exec(heading);
		if (/^[a-z]$/i.test(heading)) {
			const { values, text } = keyed(body, ["cost"]);
			out.checks.set(heading.toLowerCase(), { cost: values.get("cost") ?? "", text });
		} else if (cause !== null) {
			const { values, text } = keyed(body, ["verdict"]);
			const verdict = values.get("verdict")?.toLowerCase();
			if (verdict !== "right" && verdict !== "wrong")
				throw new Error(`KEY.md, ${heading}: verdict is "${verdict ?? ""}", want right or wrong`);
			out.causes.set(cause[1]!, { right: verdict === "right", text });
		} else if (heading.toLowerCase() === "order") {
			const { values, text } = keyed(body, ["moves", "cue"]);
			const moves = (values.get("moves") ?? "").toLowerCase().split(/[\s,]+/);
			out.order = { moves: moves.filter((m) => m !== ""), cue: values.get("cue") ?? "", text };
		} else {
			throw new Error(`KEY.md: "## ${heading}" is not a check letter, "cause N" or "order"`);
		}
	}
	return out;
}

/** What keeps a move from locking; empty when it is ready. */
export function moveProblems(move: Move, checks: Iterable<string>, used: Move[]): string[] {
	const letters = [...checks];
	const out: string[] = [];
	if (move.expect === "") out.push("Expect is empty: say what you think the check will show");
	if (move.check === "") out.push("Check is empty");
	else if (!letters.includes(move.check)) out.push(`Check must be one letter of ${letters.join(", ")}, not "${move.check}"`);
	else if (used.some((u) => u.check === move.check)) out.push(`you already ran check ${move.check}; its result is above`);
	return out;
}

export interface Progress {
	moves: Move[];
	/** The causes named, in order. The first one is what counts. */
	causes: string[];
	lessons: Map<string, string>;
}

const isSolved = (key: FirstKey, causes: string[]): boolean => causes.some((c) => key.causes.get(c)?.right === true);

const missedIn = (key: FirstKey, causes: string[]): string[] =>
	causes[0] !== undefined && key.causes.get(causes[0])?.right !== true ? [key.order.cue] : [];

function describeCheck(letter: string, doc: FirstDoc, key: FirstKey): string {
	return `${letter}. ${doc.checks.get(letter) ?? ""}\n${indent(key.checks.get(letter)?.text ?? "")}`;
}

const allRun = (key: FirstKey, moves: Move[]): boolean => moves.length >= key.checks.size;

function openStep(doc: FirstDoc, key: FirstKey, p: Progress): string {
	const n = p.moves.length + 1;
	const move = doc.moves[n - 1];
	const out: string[] = [];
	if (allRun(key, p.moves)) out.push("You have run every check. Name the cause.");
	else if (move === undefined) out.push(`"## Move ${n}" is missing from FIRST.md; put the heading back with its Expect: and Check: lines.`);
	else if (move.expect === "" && move.check === "") {
		out.push(
			`Next: move ${n} of at most ${MOVES_MAX}. Fill in Expect first, then Check with one letter; the letter locks the move.${n > 1 ? '\nOr name the cause under "## Cause" when you know it.' : ""}`,
		);
	} else {
		const problems = moveProblems(move, key.checks.keys(), p.moves);
		out.push(`Move ${n} is not locked yet:\n${problems.map((x) => `  - ${x}`).join("\n")}`);
	}
	if (doc.cause !== "" && !p.causes.includes(doc.cause)) {
		const digits = [...key.causes.keys()].join(", ");
		if (!key.causes.has(doc.cause)) out.push(`Cause must be one of ${digits}, not "${doc.cause}".`);
		else if (p.moves.length === 0) out.push("Cause does not count before your first move.");
		else
			out.push(
				"You named a cause before you had seen a result, so it does not count yet. Read the result, change the cause if you like, and save or run again.",
			);
	}
	return out.join("\n");
}

function reveal(doc: FirstDoc, key: FirstKey, p: Progress): string[] {
	const right = p.causes.find((c) => key.causes.get(c)?.right === true)!;
	const out = [`Cause ${right} is right: ${doc.causes.get(right) ?? ""}\n${indent(key.causes.get(right)!.text)}`];
	if (p.causes[0] !== right) out.push(`Your first answer was cause ${p.causes[0]}, and that is the one that counts.`);
	const count = (n: number): string => `${n} move${n === 1 ? "" : "s"}`;
	const { moves, text } = key.order;
	out.push(
		`You used ${count(p.moves.length)} (${p.moves.map((m) => m.check).join(", ")}); the reference uses ${moves.length} (${moves.join(", ")}).\n${indent(text)}`,
	);
	const next = moves.find((letter) => !p.moves.some((m) => m.check === letter));
	if (next !== undefined) out.push(`The reference also runs check ${next}. Did your checks rule out every other cause?`);
	const unused = [...key.checks.keys()].filter((c) => !p.moves.some((m) => m.check === c));
	if (unused.length > 0)
		out.push(`What the other checks would have shown:\n\n${unused.map((c) => describeCheck(c, doc, key)).join("\n\n")}`);
	return out;
}

export const first: Gate<Progress> = {
	folder: "first",

	parse(saved) {
		const all = parts(saved).parts;
		const causes = all.filter((p) => p.heading === CAUSE).map((p) => fields(p.body, [CAUSE]).values.get(CAUSE) ?? "");
		return { moves: parseFirst(saved).moves, causes, lessons: lessonsIn(all) };
	},

	format: ({ moves, causes, lessons }) =>
		[
			...moves.map((m, i) => `## Move ${i + 1}\nExpect: ${m.expect}\nCheck: ${m.check}\n`),
			...causes.map((c) => `## ${CAUSE}\n${CAUSE}: ${c}\n`),
			formatLessons(lessons),
		].join("\n"),

	advance(docs, saved) {
		const doc = parseFirst(docs.doc);
		const key = parseKey(docs.key);
		const moves = [...saved.moves];
		const causes = [...saved.causes];
		// Once the reveal is out, another move would only change the count.
		if (!isSolved(key, causes)) {
			for (const move of doc.moves.slice(moves.length)) {
				if (moveProblems(move, key.checks.keys(), moves).length > 0) break;
				moves.push(move);
			}
			// A cause written before any result was on the screen is a guess.
			if (saved.moves.length > 0 && key.causes.has(doc.cause) && !causes.includes(doc.cause)) causes.push(doc.cause);
		}
		const lessons = keepLessons(missedIn(key, causes), saved.lessons, lessonsIn(parts(docs.doc).parts));
		return { moves, causes, lessons };
	},

	// The first cause named decides, whatever the learner changes it to.
	outcomes(docs, before, after): Outcome[] {
		if (before.causes.length > 0 || after.causes.length === 0) return [];
		const key = parseKey(docs.key);
		return [{ cue: key.order.cue, caught: missedIn(key, after.causes).length === 0 }];
	},

	judge(docs, _before, after) {
		const doc = parseFirst(docs.doc);
		const key = parseKey(docs.key);
		const missed = missedIn(key, after.causes);
		const out = after.moves.map((m, i) => `Move ${i + 1}, expecting: ${m.expect}\n${describeCheck(m.check, doc, key)}`);
		const edited = after.moves.findIndex((m, i) => {
			const now = doc.moves[i];
			return now !== undefined && now.expect + now.check !== "" && (now.expect !== m.expect || now.check !== m.check);
		});
		if (edited !== -1) out.push(`Move ${edited + 1} was edited after it locked; what you wrote first counts.`);
		if (!isSolved(key, after.causes)) {
			const tried = after.causes.includes(doc.cause) ? doc.cause : after.causes.at(-1);
			if (tried !== undefined) {
				out.push(
					`Cause ${tried} is not the one: ${doc.causes.get(tried) ?? ""}\n${indent(key.causes.get(tried)!.text)}${allRun(key, after.moves) ? "" : "\nYou may change it, or make another move."}`,
				);
			}
			out.push(openStep(doc, key, after));
			const progress = after.moves.length > 0 ? `move ${Math.min(after.moves.length + 1, MOVES_MAX)} of at most ${MOVES_MAX}` : undefined;
			return { done: false, missed, report: out.join("\n\n"), answered: false, progress };
		}
		out.push(...reveal(doc, key, after));
		const waiting = waitingFor(missed, after.lessons, "FIRST.md", docs.doc);
		if (waiting !== "") out.push(waiting);
		const progress = waiting === "" ? undefined : "Next time lines";
		return { done: waiting === "", missed, report: out.join("\n\n"), answered: true, progress };
	},
};
