import assert from "node:assert/strict";
import { test } from "node:test";
import * as kit from "../_kit/ast.ts";
import { loadConfig } from "./config.ts";

// A note on the source check in this file. It reads your code and looks for
// one way of writing it, and code rarely has only one right answer. If your
// version is correct and the check still rejects it, the check is at fault,
// not you, and we are sorry for the trouble. To move on, copy ours from
// solutions/ at the same path and compare the two: seeing what we were going
// for, and where you disagree, is part of the lesson.

test("a good environment", () => {
	assert.deepEqual(loadConfig({ PORT: "8080", HOST: "api.example.com" }), { port: 8080, host: "api.example.com" });
});

function problem(env: Record<string, string | undefined>, key: string): void {
	let thrown: unknown;
	try {
		loadConfig(env);
	} catch (err) {
		thrown = err;
	}
	assert.ok(thrown !== undefined, `${JSON.stringify(env)} was accepted`);
	assert.ok(
		thrown instanceof Error,
		`${JSON.stringify(env)} threw ${typeof thrown} ${JSON.stringify(thrown)}, not an Error: no stack, no message, and the variable name was never added`,
	);
	assert.match(thrown.message, new RegExp(key), `the message does not say which variable is wrong: ${thrown.message}`);
}

test("a bad port", () => {
	problem({ PORT: "eighty", HOST: "api.example.com" }, "PORT");
	problem({ PORT: "70000", HOST: "api.example.com" }, "PORT");
});

test("a missing host", () => {
	problem({ PORT: "8080" }, "HOST");
});

test("source: nothing but Errors are thrown", () => {
	const src = kit.parse(import.meta.dirname, "config.ts");
	const strings = [kit.SyntaxKind.StringLiteral, kit.SyntaxKind.TemplateExpression, kit.SyntaxKind.NoSubstitutionTemplateLiteral];
	for (const node of src.all(kit.SyntaxKind.ThrowStatement)) {
		const throwsString = node.getChildren(src.file).some((c) => strings.includes(c.kind));
		assert.ok(!throwsString, `config.ts:${src.line(node)} throws a string, which has no stack and no message`);
	}
});
