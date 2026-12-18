// I AM NOT DONE

// Node's ES module loader does not guess file names. An import with no
// extension names a file with no extension, which does not exist, so the
// program dies at load with ERR_MODULE_NOT_FOUND. Bundlers and older setups
// let you leave the extension off, which is why tutorials do; Node never has.
//
//	Error [ERR_MODULE_NOT_FOUND]: Cannot find module '/app/src/dates'
//
// The compiler's error suggests "./format.js". That is right for code that
// is compiled to JavaScript first; this repo runs the .ts files as they are.
// When you do compile for publishing, rewriteRelativeImportExtensions turns
// ".ts" into ".js" in the output.
//
// Done when: report.ts loads under Node and `table` aligns rows in columns.
import { padEnd } from "./format";

export function table(rows: readonly [string, number][]): string {
	return rows.map(([name, count]) => `${padEnd(name, 10)}${count}`).join("\n");
}
