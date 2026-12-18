import assert from "node:assert/strict";
import { test } from "node:test";
import * as kit from "../_kit/ast.ts";
import { invoiceTotal } from "./invoice.ts";

// A note on the source check in this file. It reads your code and looks for
// one way of writing it, and code rarely has only one right answer. If your
// version is correct and the check still rejects it, the check is at fault,
// not you, and we are sorry for the trouble. To move on, copy ours from
// solutions/ at the same path and compare the two: seeing what we were going
// for, and where you disagree, is part of the lesson.

test("one invoice", () => {
	const total = invoiceTotal([
		{ description: "hosting", unitCents: 2500, quantity: 2 },
		{ description: "support", unitCents: 1000, quantity: 1 },
	]);
	assert.equal(total, 6000);
});

test("an empty invoice costs nothing", () => {
	assert.equal(invoiceTotal([]), 0);
});

test("invoices one after another", () => {
	const first = invoiceTotal([{ description: "domain", unitCents: 1200, quantity: 1 }]);
	const second = invoiceTotal([{ description: "domain", unitCents: 1200, quantity: 1 }]);
	assert.equal(first, 1200);
	assert.equal(second, 1200, `the same invoice cost ${first} and then ${second}: state from the first call is still there`);
});

test("source: no Java-style accessor classes", () => {
	const src = kit.parse(import.meta.dirname, "invoice.ts");
	for (const method of src.all(kit.SyntaxKind.MethodDeclaration)) {
		const name = src.text(method).match(/^\w+/)?.[0] ?? "";
		assert.doesNotMatch(name, /^(get|set)[A-Z]/, `invoice.ts:${src.line(method)} has a Java-style accessor ${name}()`);
	}
	for (const cls of src.all(kit.SyntaxKind.ClassDeclaration)) {
		assert.fail(`invoice.ts:${src.line(cls)} declares a class to do the work of one function call`);
	}
});
