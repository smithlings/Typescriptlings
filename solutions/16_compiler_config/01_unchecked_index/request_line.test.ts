import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { type Node, SyntaxKind } from "typescript/ast";
import { API } from "typescript/sync";
import { parseRequestLine } from "./request_line.ts";

test("a method and a path are parsed", () => {
	assert.deepEqual(parseRequestLine("get /users/42"), { method: "GET", path: "/users/42" });
});

test("lines without exactly a method and a path are refused", () => {
	for (const line of ["", "GET", "GET /a /b", "GET users"]) {
		const got = parseRequestLine(line);
		assert.equal(got, undefined, `${JSON.stringify(line)} gave ${JSON.stringify(got)}, want undefined`);
	}
});

test("source: no ! that silences the compiler", () => {
	const api = new API({ cwd: import.meta.dirname });
	try {
		const path = join(import.meta.dirname, "request_line.ts");
		const { sourceFile } = api.createSourceFile(path, readFileSync(path, "utf8"));
		const found: string[] = [];
		const visit = (node: Node): void => {
			if (node.kind === SyntaxKind.NonNullExpression) found.push(node.getText(sourceFile));
			node.forEachChild(visit);
		};
		visit(sourceFile);
		assert.deepEqual(found, [], "request_line.ts tells the compiler these values are there instead of checking them");
	} finally {
		api.close();
	}
});
