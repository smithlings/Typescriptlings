import assert from "node:assert/strict";
import { test } from "node:test";
import * as kit from "../_kit/ast.ts";
import { openTicket } from "./tickets.ts";

// A note on the source check in this file. It reads your code and looks for
// one way of writing it, and code rarely has only one right answer. If your
// version is correct and the check still rejects it, the check is at fault,
// not you, and we are sorry for the trouble. To move on, copy ours from
// solutions/ at the same path and compare the two: seeing what we were going
// for, and where you disagree, is part of the lesson.

test("defaults", () => {
	assert.deepEqual(openTicket("printer on fire"), { title: "printer on fire", priority: "normal", tags: ["triage"] });
});

test("extra tags and priority", () => {
	const ticket = openTicket("login broken", { priority: "high", tags: ["auth"] });
	assert.deepEqual(ticket, { title: "login broken", priority: "high", tags: ["triage", "auth"] });
});

test("tickets do not share tags", () => {
	openTicket("vpn down", { tags: ["network"] });
	const later = openTicket("new laptop");
	assert.deepEqual(
		later.tags,
		["triage"],
		`a ticket with no extra tags got ${JSON.stringify(later.tags)}: tags from earlier tickets leaked into it`,
	);
});

test("source: no changeable module-level objects", () => {
	const src = kit.parse(import.meta.dirname, "tickets.ts");
	const literals = [kit.SyntaxKind.ObjectLiteralExpression, kit.SyntaxKind.ArrayLiteralExpression];
	for (const statement of src.file.statements) {
		if (statement.kind !== kit.SyntaxKind.VariableStatement) continue;
		for (const decl of src.nodes.filter((n) => n.kind === kit.SyntaxKind.VariableDeclaration && n.parent?.parent === statement)) {
			const literal = decl.getChildren(src.file).some((c) => literals.includes(c.kind));
			assert.ok(
				!literal,
				`tickets.ts:${src.line(decl)} keeps an object at module level that any call can change: ${src.text(decl).slice(0, 60)}`,
			);
		}
	}
});
