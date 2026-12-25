import assert from "node:assert/strict";
import { test } from "node:test";
import * as kit from "../_kit/ast.ts";
import { parseExpenses } from "./parse.ts";
import { summarize } from "./report.ts";

// A note on the source check in this file. It reads your code and looks for
// one way of writing it, and code rarely has only one right answer. If your
// version is correct and the check still rejects it, the check is at fault,
// not you, and we are sorry for the trouble. To move on, copy ours from
// solutions/ at the same path and compare the two: seeing what we were going
// for, and where you disagree, is part of the lesson.

const HEADER = "category,cents,note";

test("one expense per category", () => {
	const csv = [HEADER, "travel,8000,train to Porto", "meals,1250,lunch"].join("\n");
	assert.equal(summarize(csv), "travel: 80.00\nmeals: 12.50\ntotal: 92.50");
});

test("several expenses in one category", () => {
	const csv = [HEADER, "meals,1250,lunch", "meals,800,coffee", "meals,0,water"].join("\n");
	assert.equal(summarize(csv), "meals: 20.50\ntotal: 20.50", "the amounts were joined as text instead of added");
});

test("an export that ends with a newline", () => {
	const csv = `${HEADER}\noffice,1999,stapler\n`;
	assert.equal(
		summarize(csv),
		"office: 19.99\ntotal: 19.99",
		"the app ends every export with a newline, and the empty last line was read as a row",
	);
});

test("no expenses", () => {
	assert.equal(summarize(HEADER), "total: 0.00");
});

function rejects(csv: string, line: number): void {
	let thrown: unknown;
	try {
		const rows = parseExpenses(csv);
		thrown = `no error, but the rows ${JSON.stringify(rows)}`;
	} catch (err) {
		thrown = err;
	}
	assert.ok(thrown instanceof Error, `${JSON.stringify(csv)} gave ${String(thrown)}, want an Error that names line ${line}`);
	assert.match(thrown.message, new RegExp(`line ${line}\\b`), `the message does not name line ${line}: ${thrown.message}`);
}

test("bad rows", () => {
	rejects(`${HEADER}\nmeals,1250,lunch\nsnacks,300,crisps`, 3);
	rejects(`${HEADER}\nmeals,twelve,lunch`, 2);
	rejects(`${HEADER}\nmeals,,lunch`, 2);
});

test("source: the habits this chapter has covered", () => {
	for (const name of ["expenses.ts", "parse.ts", "report.ts"]) {
		const src = kit.parse(import.meta.dirname, name);
		for (const node of src.all(kit.SyntaxKind.AnyKeyword)) {
			assert.fail(`${name}:${src.line(node)} uses any, which turns off type checking for everything read through it`);
		}
		for (const node of src.all(kit.SyntaxKind.ForStatement)) {
			assert.fail(`${name}:${src.line(node)} walks an array with an index it manages by hand`);
		}
		const strings = [kit.SyntaxKind.StringLiteral, kit.SyntaxKind.TemplateExpression, kit.SyntaxKind.NoSubstitutionTemplateLiteral];
		for (const node of src.all(kit.SyntaxKind.ThrowStatement)) {
			const throwsString = node.getChildren(src.file).some((c) => strings.includes(c.kind));
			assert.ok(!throwsString, `${name}:${src.line(node)} throws a string, which has no stack and no message`);
		}
	}
});
