import assert from "node:assert/strict";
import { test } from "node:test";
import * as kit from "../_kit/ast.ts";
import { estimateLine, receiptLine, totalLine } from "./receipt.ts";

// A note on the source check in this file. It reads your code and looks for
// one way of writing it, and code rarely has only one right answer. If your
// version is correct and the check still rejects it, the check is at fault,
// not you, and we are sorry for the trouble. To move on, copy ours from
// solutions/ at the same path and compare the two: seeing what we were going
// for, and where you disagree, is part of the lesson.

test("a receipt line", () => {
	assert.equal(receiptLine({ name: "coffee", cents: 250 }), "coffee 2.50");
});

test("an estimate", () => {
	assert.equal(estimateLine(740), "About EUR 7");
});

test("the total", () => {
	assert.equal(totalLine(740), "Total EUR 7.40", "the total is the exact amount with the currency code");
	assert.equal(totalLine(5), "Total EUR 0.05");
});

test("source: no boolean flag parameters", () => {
	const src = kit.parse(import.meta.dirname, "receipt.ts");
	for (const param of src.all(kit.SyntaxKind.Parameter)) {
		const { type, initializer } = param as kit.Node & { type?: kit.Node; initializer?: kit.Node };
		const named = (type === undefined ? initializer && src.text(initializer) : src.text(type)) ?? "";
		// boolean, or the same two choices spelled true | false or 0 | 1.
		const flag = named !== "" && named.split("|").every((part) => /^(boolean|true|false|0|1|undefined|)$/.test(part.trim()));
		assert.ok(
			!flag,
			`receipt.ts:${src.line(param)} takes a flag (${src.text(param)}); at the call site a bare true, false, 0 or 1 does not say what it switches`,
		);
	}
});
