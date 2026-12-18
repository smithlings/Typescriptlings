// I AM NOT DONE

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
export interface Finding {
	file: string;
	/** 1-based line of the JSON.parse call. */
	line: number;
}

export interface Input {
	file: string;
	text: string;
}

const CAST = /JSON\.parse\(.*\)\s*as\s+(?!unknown\b)/;

export function findUncheckedParses(inputs: readonly Input[]): Finding[] {
	const findings: Finding[] = [];
	for (const { file, text } of inputs) {
		text.split("\n").forEach((line, i) => {
			if (CAST.test(line)) findings.push({ file, line: i + 1 });
		});
	}
	return findings;
}
