// legacy-money.ts rounds the wrong way for two currencies and is being
// removed. Every runtime use must go before it can, and new ones must not
// creep back in. This script lists them, for the migration and as a
// pre-commit check:
//
//	node legacy.ts corpus/*.mts
//	corpus/checkout.mts:1                     (one line per use, exit 1)
//
// A use is anything that loads the module when the program runs: an
// import, a re-export, or `await import(...)`, of any path ending in
// legacy-money.ts. A type-only import or export loads nothing and is fine;
// so are comments and strings that mention the file.
//
// Done when: `findLegacyImports` returns a `Finding` at the line of each
// runtime use in corpus/, and the script prints them and exits 1 (0 when
// there are none).
import { readFileSync } from "node:fs";
import { type Node, SyntaxKind } from "typescript/ast";
import { isCallExpression, isExportDeclaration, isImportDeclaration, isStringLiteral } from "typescript/ast/is";
import { API } from "typescript/sync";

export interface Finding {
	file: string;
	/** 1-based line where the import, export or import() starts. */
	line: number;
}

const isLegacy = (specifier: Node | undefined): boolean =>
	specifier !== undefined && isStringLiteral(specifier) && /(^|\/)legacy-money\.ts$/.test(specifier.text);

function loadsLegacy(node: Node): boolean {
	if (isImportDeclaration(node)) return node.importClause?.phaseModifier !== SyntaxKind.TypeKeyword && isLegacy(node.moduleSpecifier);
	if (isExportDeclaration(node)) return !node.isTypeOnly && isLegacy(node.moduleSpecifier);
	if (isCallExpression(node)) return node.expression.kind === SyntaxKind.ImportKeyword && isLegacy(node.arguments[0]);
	return false;
}

export function findLegacyImports(inputs: readonly { file: string; text: string }[]): Finding[] {
	const api = new API();
	try {
		const findings: Finding[] = [];
		for (const { file, text } of inputs) {
			const lease = api.createSourceFile(file, text);
			const source = lease.sourceFile;
			const visit = (node: Node): void => {
				if (loadsLegacy(node)) findings.push({ file, line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1 });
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

if (import.meta.main) {
	const files = process.argv.slice(2);
	const findings = findLegacyImports(files.map((file) => ({ file, text: readFileSync(file, "utf8") })));
	for (const f of findings) console.log(`${f.file}:${f.line}`);
	process.exitCode = findings.length > 0 ? 1 : 0;
}
