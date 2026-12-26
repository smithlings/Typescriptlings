// I AM NOT DONE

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

export interface Finding {
	file: string;
	/** 1-based line where the import, export or import() starts. */
	line: number;
}

const USE = /\bfrom\s+["'][^"']*legacy-money\.ts["']/;

export function findLegacyImports(inputs: readonly { file: string; text: string }[]): Finding[] {
	const findings: Finding[] = [];
	for (const { file, text } of inputs) {
		text.split("\n").forEach((line, i) => {
			if (USE.test(line)) findings.push({ file, line: i + 1 });
		});
	}
	return findings;
}

if (import.meta.main) {
	const files = process.argv.slice(2);
	const findings = findLegacyImports(files.map((file) => ({ file, text: readFileSync(file, "utf8") })));
	for (const f of findings) console.log(`${f.file}:${f.line}`);
	process.exitCode = findings.length > 0 ? 1 : 0;
}
