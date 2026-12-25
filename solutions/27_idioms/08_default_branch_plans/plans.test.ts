import assert from "node:assert/strict";
import { test } from "node:test";
import * as kit from "../_kit/ast.ts";
import { type Plan, seatPriceCents } from "./plans.ts";

// A note on the source check in this file. It reads your code and looks for
// one way of writing it, and code rarely has only one right answer. If your
// version is correct and the check still rejects it, the check is at fault,
// not you, and we are sorry for the trouble. To move on, copy ours from
// solutions/ at the same path and compare the two: seeing what we were going
// for, and where you disagree, is part of the lesson.

test("every plan has its price", () => {
	assert.equal(seatPriceCents("free"), 0);
	assert.equal(seatPriceCents("starter"), 800);
	assert.equal(seatPriceCents("team"), 1500);
	assert.equal(seatPriceCents("enterprise"), 4900, "enterprise seats were priced by the default branch");
});

test("a plan added later has no made-up price", () => {
	let got: unknown;
	try {
		got = seatPriceCents("trial" as Plan);
	} catch {
		got = undefined;
	}
	assert.notEqual(typeof got, "number", `a "trial" plan nobody has priced costs ${got} cents per seat`);
});

test("source: no default that hides a missing plan", () => {
	const src = kit.parse(import.meta.dirname, "plans.ts");
	for (const clause of src.all(kit.SyntaxKind.DefaultClause)) {
		const text = src.text(clause);
		assert.ok(
			/\bnever\b/.test(text),
			`plans.ts:${src.line(clause)} has a default branch that gives any plan it was not told about a price`,
		);
	}
});
