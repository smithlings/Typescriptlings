// I AM NOT DONE

// Node's ES module loader does not guess. `import "./format"` is a file
// called format with no extension, and it does not exist. Write the real
// file name:
//
//	import { formatDate } from "./dates.ts";
//
// Bundlers and older setups let you leave the extension off, which is why
// you will see it in tutorials. Node never has. When you compile TypeScript
// to JavaScript for publishing, the rewriteRelativeImportExtensions option
// turns ".ts" into ".js" in the output for you.
//
// The compiler's error suggests "./format.js". That is right for code that
// is compiled first; this repo runs the .ts files as they are, so write .ts.
//
// TODO:
//  1. Fix the import so Node can find the file.
import { padEnd } from "./format";

export function table(rows: readonly [string, number][]): string {
	return rows.map(([name, count]) => `${padEnd(name, 10)}${count}`).join("\n");
}
