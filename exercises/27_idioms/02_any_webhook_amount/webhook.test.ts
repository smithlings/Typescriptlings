import assert from "node:assert/strict";
import { test } from "node:test";
import * as kit from "../_kit/ast.ts";
import { chargeCents } from "./webhook.ts";

// A note on the source check in this file. It reads your code and looks for
// one way of writing it, and code rarely has only one right answer. If your
// version is correct and the check still rejects it, the check is at fault,
// not you, and we are sorry for the trouble. To move on, copy ours from
// solutions/ at the same path and compare the two: seeing what we were going
// for, and where you disagree, is part of the lesson.

const body = (data: unknown): string => JSON.stringify({ type: "payment.succeeded", data });

test("a well-formed payment", () => {
	assert.equal(chargeCents(body({ amount_cents: 1200, fee_cents: 30 })), 1230);
	assert.equal(chargeCents(body({ amount_cents: 0, fee_cents: 0 })), 0);
});

test("no data at all", () => {
	assert.throws(() => chargeCents(JSON.stringify({ type: "ping" })), TypeError);
	assert.throws(() => chargeCents("null"), TypeError, "a body of null was not rejected with a TypeError");
});

test("amounts that are not numbers", () => {
	for (const data of [{ amount_cents: "1200", fee_cents: 30 }, { amount_cents: 1200 }, { amount_cents: 12.5, fee_cents: 0 }]) {
		let got: unknown;
		try {
			got = chargeCents(body(data));
		} catch (err) {
			assert.ok(err instanceof TypeError, `${JSON.stringify(data)} threw ${String(err)}, want a TypeError`);
			continue;
		}
		assert.fail(`${JSON.stringify(data)} returned ${JSON.stringify(got)}, want a TypeError: amount and fee both have to be whole numbers`);
	}
});

test("source: no any", () => {
	const src = kit.parse(import.meta.dirname, "webhook.ts");
	for (const node of src.all(kit.SyntaxKind.AnyKeyword)) {
		assert.fail(`webhook.ts:${src.line(node)} uses any, which turns off type checking for everything read through it`);
	}
});

test("source: the parsed body is not given a type before it is checked", () => {
	const src = kit.parse(import.meta.dirname, "webhook.ts");
	const { SyntaxKind } = kit;
	for (const call of src.all(SyntaxKind.CallExpression).filter((n) => /^JSON\s*\.\s*parse\b/.test(src.text(n)))) {
		// Climb through parentheses and casts to whatever uses the value.
		let node = call.parent as kit.Node & { type?: kit.Node };
		while (
			node.kind === SyntaxKind.ParenthesizedExpression ||
			(node.type?.kind === SyntaxKind.UnknownKeyword && node.kind === SyntaxKind.AsExpression)
		) {
			node = node.parent;
		}
		const cast = node.kind === SyntaxKind.AsExpression || node.kind === SyntaxKind.TypeAssertionExpression;
		const stored = node.kind === SyntaxKind.VariableDeclaration && node.type?.kind !== SyntaxKind.UnknownKeyword;
		assert.ok(
			!cast && !stored,
			`webhook.ts:${src.line(call)} takes the shape of the parsed body on trust (${src.text(node)}); the compiler believes it, whatever the sender sent`,
		);
	}
});
