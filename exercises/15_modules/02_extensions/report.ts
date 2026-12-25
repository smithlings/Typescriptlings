// I AM NOT DONE

// Node's module loader does exactly what an import says. Bundlers and editors
// are more helpful, so imports copied from a bundled project can look right
// and still stop a Node program at load. Three imports in this folder, two
// here and one in jobs/nightly/total.ts, each break a different rule:
//
//	a  A package's "exports" decides which of its files can be imported.
//	b  Node does not look for an index file when an import names a folder.
//	c  Node does not add an extension to a file name.
//	d  Names that are only types are gone when the program runs.
//	e  Node does not read tsconfig.json, so a "paths" alias means nothing to it.
//
// package.json has a field for aliases that Node and the compiler both read:
//
//	"imports": { "#utils/*": "./src/utils/*" }
//
// Done when: `table` puts a heading above aligned rows, `totalLine` formats
// the total, total.ts can move to another folder without an edit, and ANSWER
// has the letter of the broken rule behind each import as it was shipped.
import { HEADING } from "./columns";
import { padEnd } from "./format";

export function table(rows: readonly [string, number][]): string {
	const all = [[HEADING.method, HEADING.requests] as const, ...rows];
	return all.map(([name, count]) => `${padEnd(name, 10)}${count}`).join("\n");
}
