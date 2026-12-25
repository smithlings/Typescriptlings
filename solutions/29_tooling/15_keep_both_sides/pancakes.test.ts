import assert from "node:assert/strict";
import { test } from "node:test";
import { HAND_IN, type History, openResult, show } from "../_kit/git.ts";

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

test("every old commit is still in the history", () => {
	const [lost] = open().missing("main");
	assert.ok(
		lost === undefined,
		`the commit ${lost && show(lost)} was there when you began and is gone from your history. Others already have it. "Lose a commit and get it back" in the README of this chapter shows how to find it`,
	);
});

test("an order says again what is inside", () => {
	expectOrder("2 nut", "2 x nut: 9.00\nContains: milk, egg, nuts", "a customer has to know about the nuts");
	expectOrder("1 sugar", "1 x sugar: 3.00\nContains: milk, egg", "a customer has to know about the milk");
});

test("the two good commits still work", () => {
	expectOrder("2 nut sunday", "2 x nut: 8.10\nContains: milk, egg, nuts", "there is 10 percent off on Sundays");
	expectOrder("0 nut", "COUNT has to be 1 or more", "an order of 0 is refused");
});
