// Twice this year a webhook sent a field as a string where the code
// expected a number, and `JSON.parse(body) as Event` let it straight in:
// a cast is a promise to the compiler, not a check. The team wants every
// such cast found before review. A JSON.parse result may be stored as
// `unknown` and validated; a cast to anything else is the problem.
//
// The search below reads line by line. It trips over comments and strings
// that mention JSON.parse and misses casts spread over lines or written
// another way. The test runs it on the three files in corpus/.
//
//	const event = JSON.parse(body) as Event; // reported
//	const raw: unknown = JSON.parse(body);    // fine
//
// Done when: `findUncheckedParses` returns a `Finding` for every JSON.parse
// result cast to a type other than unknown in corpus/, at the line where
// JSON.parse appears, and nothing else.
import { type Node, type SourceFile, SyntaxKind } from "typescript/ast";
import { API } from "typescript/sync";

export interface Finding {
	file: string;
	/** 1-based line of the JSON.parse call. */
	line: number;
}

export interface Input {
	file: string;
	text: string;
}

function isJsonParse(node: Node): boolean {
	if (node.kind !== SyntaxKind.CallExpression) return false;
	const callee = (node as Node & { expression: Node }).expression;
	if (callee.kind !== SyntaxKind.PropertyAccessExpression) return false;
	const access = callee as Node & { expression: Node; name: Node };
	return access.expression.kind === SyntaxKind.Identifier && access.expression.getText() === "JSON" && access.name.getText() === "parse";
}

/** True if the value of `call` reaches a cast to a type other than unknown. */
function isCastToType(call: Node): boolean {
	let node = call.parent;
	while (node !== undefined) {
		if (node.kind === SyntaxKind.AsExpression || node.kind === SyntaxKind.TypeAssertionExpression) {
			if ((node as Node & { type: Node }).type.kind !== SyntaxKind.UnknownKeyword) return true;
		} else if (node.kind !== SyntaxKind.ParenthesizedExpression) {
			return false;
		}
		node = node.parent;
	}
	return false;
}

export function findUncheckedParses(inputs: readonly Input[]): Finding[] {
	const api = new API();
	try {
		const findings: Finding[] = [];
		for (const { file, text } of inputs) {
			const lease = api.createSourceFile(file, text);
			const source: SourceFile = lease.sourceFile;
			const visit = (node: Node): void => {
				if (isJsonParse(node) && isCastToType(node)) {
					findings.push({ file, line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1 });
				}
				node.forEachChild(visit);
			};
			visit(source);
			lease.dispose();
		}
		return findings;
	} finally {
		api.close();
	}
}
