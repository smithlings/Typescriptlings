// Shared by the source checks in this chapter. It parses one file with the
// TypeScript 7 API (the same parser tsc uses) and lets a test look for the
// shapes of code it reports. You do not need to read or change it.
//
// Never hand a Node to an assert function as a value: printing one walks the
// whole tree and can take minutes. Assert on booleans and strings instead.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { type Node, type SourceFile, SyntaxKind } from "typescript/ast";
import { API } from "typescript/sync";

export type { Node };
export { SyntaxKind };

export interface Parsed {
	readonly file: SourceFile;
	/** Every node in the file, parents before children. */
	readonly nodes: readonly Node[];
	/** The nodes of one kind. */
	all(kind: SyntaxKind): Node[];
	/** The source text of a node, without leading comments. */
	text(node: Node): string;
	/** The 1-based line a node starts on. */
	line(node: Node): number;
}

/** Parse path (relative to dir) and close the parser before returning. */
export function parse(dir: string, path: string): Parsed {
	const full = resolve(dir, path);
	const source = readFileSync(full, "utf8");
	const api = new API({ cwd: dir });
	try {
		const file = api.createSourceFile(full, source).sourceFile;
		const nodes: Node[] = [];
		const walk = (node: Node): void => {
			nodes.push(node);
			node.forEachChild((child) => {
				walk(child);
			});
		};
		walk(file);
		return {
			file,
			nodes,
			all: (kind) => nodes.filter((n) => n.kind === kind),
			text: (node) => source.slice(node.getStart(file), node.end),
			line: (node) => file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1,
		};
	} finally {
		api.close();
	}
}
