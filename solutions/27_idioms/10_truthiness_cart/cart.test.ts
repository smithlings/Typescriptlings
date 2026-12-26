import assert from "node:assert/strict";
import { test } from "node:test";
import * as kit from "../_kit/ast.ts";
import { lineTotal } from "./cart.ts";

// A note on the source check in this file. It reads your code and looks for
// one way of writing it, and code rarely has only one right answer. If your
// version is correct and the check still rejects it, the check is at fault,
// not you, and we are sorry for the trouble. To move on, copy ours from
// solutions/ at the same path and compare the two: seeing what we were going
// for, and where you disagree, is part of the lesson.

test("ordinary lines", () => {
	assert.equal(lineTotal({ sku: "mug", unitCents: 900, quantity: 2 }), 1800);
	assert.equal(lineTotal({ sku: "mug", unitCents: 900 }), 900);
	assert.equal(lineTotal({ sku: "mug", unitCents: 900, quantity: 2, discountPercent: 50 }), 900);
});

test("a line whose quantity was set to 0", () => {
	assert.equal(
		lineTotal({ sku: "mug", unitCents: 900, quantity: 0 }),
		0,
		"quantity 0 is falsy, so it was read as 'no quantity given' and the line was charged for one mug",
	);
});

test("a free item", () => {
	assert.doesNotThrow(
		() => lineTotal({ sku: "sticker", unitCents: 0 }),
		"a price of 0 is falsy, so a free sticker was rejected as having no price",
	);
	assert.equal(lineTotal({ sku: "sticker", unitCents: 0 }), 0);
});

test("a price that is not a number is still refused", () => {
	assert.throws(() => lineTotal({ sku: "mug", unitCents: Number.NaN }), RangeError);
	assert.throws(() => lineTotal({ sku: "mug", unitCents: -1 }), RangeError);
});

test("source: numbers are not tested for truthiness", () => {
	const src = kit.parse(import.meta.dirname, "cart.ts");
	for (const node of src.all(kit.SyntaxKind.BinaryExpression)) {
		const text = src.text(node);
		assert.ok(!/^[\w.]+\s*\|\|/.test(text), `cart.ts:${src.line(node)} picks a fallback with || (${text}), which also replaces 0`);
	}
	for (const node of src.all(kit.SyntaxKind.PrefixUnaryExpression)) {
		const text = src.text(node);
		assert.ok(!/^![\w.]+$/.test(text), `cart.ts:${src.line(node)} tests a number for truthiness (${text}), which treats 0 as missing`);
	}
});
