import assert from "node:assert/strict";
import { test } from "node:test";
import { HAND_IN, type History, openResult, show } from "../_kit/git.ts";

// Stage 2: bring in the branch.
//
// A colleague worked on a branch called box, for people who take their pancakes home. Go back to
// your clone with `cd /tmp/pancakes`, read what the branch says, and merge it:
//
//	git log origin/box
//	git merge origin/box
//
// Git stops, because main and the branch changed the same line. The README shows how to read what
// git wrote into the file. You decide what the line says now. Then hand in again.
//
// Done when: the commits of the branch are in the history. With `box` at the end an order costs
// 2.00 more. What that means on a Sunday, the branch says.
const open = (): History => openResult(import.meta.dirname);

/** Runs an order in the last commit and compares all that it prints. */
function expectOrder(args: string, want: string, why: string): void {
	const h = open();
	const last = h.last();
	const file = h.holds(last, "<<<<<<<");
	assert.equal(
		file,
		undefined,
		`your last commit, ${show(last)}, still has the lines in ${file} with which git marks a conflict. ${HAND_IN}`,
	);
	const { output } = h.node(last, "order.ts", ...args.split(" "));
	assert.equal(
		output,
		want,
		`in your last commit, ${show(last)}, node order.ts ${args} prints ${JSON.stringify(output)}, want ${JSON.stringify(want)}: ${why}. ${HAND_IN}`,
	);
}

test("the branch is merged", () => {
	const h = open();
	const [missing] = h.missing("box");
	assert.ok(
		missing === undefined,
		`the commit ${missing && show(missing)} of the branch box is not in the history of your last commit, ${show(h.last())}. Did you commit the merge, and hand in again after it?`,
	);
});

test("the discount and the box both count", (t) => {
	if (open().missing("box").length > 0) return t.skip("the branch is not merged yet");
	expectOrder("2 nut sunday", "2 x nut: 8.10\nContains: milk, egg, nuts", "there is 10 percent off on Sundays, says main");
	expectOrder("2 nut box", "2 x nut: 11.00\nContains: milk, egg, nuts", "the box costs 2.00, says the branch");
	expectOrder(
		"2 nut sunday box",
		"2 x nut: 10.10\nContains: milk, egg, nuts",
		'the message of "Take 2.00 for the box" says what holds on a Sunday, see git log origin/box',
	);
	expectOrder("2 nut", "2 x nut: 9.00\nContains: milk, egg, nuts", "no discount and no box");
});
