import assert from "node:assert/strict";
import { test } from "node:test";
import { type Commit, HAND_IN, type History, openResult, show } from "../_kit/git.ts";

const open = (): History => openResult(import.meta.dirname);

/** The way out when a commit is wrong, and not only missing. */
const START_OVER =
	'A later commit does not change an earlier one, so start over. "Everything went wrong" in the README of this chapter says how';

const RIGHT = "Mia sings in 0 minutes\nTom sings in 3 minutes\nZoe sings in 7 minutes\nIda sings in 11 minutes\nLeo sings in 16 minutes";

/** What is wrong with the waits that this commit prints, or undefined. */
function wrongWait(h: History, c: Commit): string | undefined {
	const { ok, output } = h.node(c, "queue.ts");
	if (!ok) return `it does not run: ${output}`;
	if (output === RIGHT) return undefined;
	const got = output.split("\n");
	const i = RIGHT.split("\n").findIndex((l, n) => l !== got[n]);
	return i < 0 ? `it prints more than the queue: ${JSON.stringify(output)}` : `it prints "${got[i] ?? ""}", want "${RIGHT.split("\n")[i]}"`;
}

/** The new commits with a DEBUG line. Its output hides what else they do, so other tests wait for it. */
const debugged = (h: History): Commit[] => h.added().filter((c) => h.holds(c, "DEBUG") !== undefined);

/** Why no commit has the repair alone, or undefined when one has. */
function notAlone(h: History): string | undefined {
	const states: string[] = [];
	let spoiled = false;
	for (const c of h.added()) {
		const wrong = wrongWait(h, c);
		const file = h.holds(c, "--only");
		if (wrong === undefined && file === undefined) return undefined;
		spoiled ||= file !== undefined;
		const only = file === undefined ? "" : `, and it has a part of --only, in ${file}`;
		states.push(`${show(c)}: ${wrong ?? "it has the repair"}${only}`);
	}
	return `no commit has the repair alone. Your commits, oldest first:\n${states.join("\n")}\n${spoiled ? START_OVER : HAND_IN}`;
}

const runs = (h: History, c: Commit): boolean => h.node(c, "queue.ts").ok;

test("every old commit is still in the history", () => {
	const [lost] = open().missing("main");
	assert.ok(
		lost === undefined,
		`the commit ${lost && show(lost)} was there when you began and is gone from your history. Others already have it. "Lose a commit and get it back" in the README of this chapter shows how to find it`,
	);
});

test("every new commit runs in a fresh clone", () => {
	const h = open();
	for (const c of h.added()) {
		const { ok, output } = h.node(c, "queue.ts");
		assert.ok(ok, `the commit ${show(c)} does not run: ${output}. ${START_OVER}`);
	}
});

test("no new commit has the DEBUG line", () => {
	const h = open();
	const [c] = debugged(h);
	assert.ok(c === undefined, c && `the commit ${show(c)} has the DEBUG line in ${h.holds(c, "DEBUG")}. ${START_OVER}`);
});

test("one commit has the repair and nothing of --only", (t) => {
	const h = open();
	if (debugged(h).length > 0 || !h.added().every((c) => runs(h, c))) return t.skip("another test says first what is wrong");
	const why = notAlone(h);
	assert.ok(why === undefined, why);
});

test("the last commit has the repair and --only", (t) => {
	const h = open();
	if (debugged(h).length > 0 || notAlone(h) !== undefined) return t.skip("another test says first what is wrong");
	const last = h.last();
	const rest = "Did you commit the rest too, and hand in again after it? The bundle does not follow your clone";
	const wrong = wrongWait(h, last);
	assert.ok(wrong === undefined, `in your last commit, ${show(last)}, the waits are not right: ${wrong}. ${rest}`);
	for (const [name, want] of [
		["Zoe", "Zoe sings in 7 minutes"],
		["Leo", "Leo sings in 16 minutes"],
	] as const) {
		const { output } = h.node(last, "queue.ts", "--only", name);
		assert.equal(
			output,
			want,
			`in your last commit, ${show(last)}, node queue.ts --only ${name} prints ${JSON.stringify(output)}, want "${want}". ${rest}`,
		);
	}
});

test("every new commit has a first line of its own", () => {
	const h = open();
	const seen = new Map(h.commits("refs/course/main").map((c) => [c.subject, c]));
	for (const c of h.added()) {
		assert.notEqual(c.subject, "", `the commit ${show(c)} has no message. ${START_OVER}`);
		const other = seen.get(c.subject);
		assert.ok(other === undefined, `the commits ${other && show(other)} and ${show(c)} have the same first line. ${START_OVER}`);
		seen.set(c.subject, c);
	}
});
