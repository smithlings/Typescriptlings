import assert from "node:assert/strict";
import { test } from "node:test";
import * as kit from "../_kit/ast.ts";
import { type Invoice, isClosed, label } from "./status.ts";

// A note on the source check in this file. It reads your code and looks for
// one way of writing it, and code rarely has only one right answer. If your
// version is correct and the check still rejects it, the check is at fault,
// not you, and we are sorry for the trouble. To move on, copy ours from
// solutions/ at the same path and compare the two: seeing what we were going
// for, and where you disagree, is part of the lesson.

test("open invoices", () => {
	assert.equal(isClosed({ id: "INV-1", status: "draft" }), false);
	assert.equal(isClosed({ id: "INV-2", status: "open" }), false);
});

test("closed invoices", () => {
	assert.equal(isClosed({ id: "INV-3", status: "paid" }), true);
	assert.equal(isClosed({ id: "INV-4", status: "void" }), true, "a void invoice counted as open");
});

test("label", () => {
	assert.equal(label({ id: "INV-3", status: "paid" }), "INV-3 (paid)");
});

test("a misspelled status does not compile", () => {
	// @ts-expect-error: "payed" is not a status
	const typo: Invoice = { id: "INV-5", status: "payed" };
	void typo;
});

test("source: a status is not just any string", () => {
	const src = kit.parse(import.meta.dirname, "status.ts");
	for (const prop of src.all(kit.SyntaxKind.PropertySignature)) {
		const text = src.text(prop);
		assert.ok(
			!/^(readonly\s+)?status\??\s*:\s*string\s*;?$/.test(text),
			`status.ts:${src.line(prop)} types the status as any string (${text}), so a misspelled status compiles`,
		);
	}
});
