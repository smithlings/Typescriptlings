// I AM NOT DONE

// Count log lines by level, in the order levels first appear, and stop at the
// first FATAL line: nothing after a crash is trustworthy, in that file or the
// files after it. For each level, keep where it was seen last, as file:line,
// both counted from 1.
//
//	tally([["INFO a", "WARN b"], ["INFO c"]]) // [["INFO", 2, "2:1"], ["WARN", 1, "1:2"]]
//
// TODO:
//  1. Lines that have no level are skipped already. Keep it that way.
//  2. Say where a line is, also when the same text comes twice (02).
//  3. Stop the whole scan at FATAL, after counting it (03).
//
// Done when: `tally` counts levels in first-seen order, with the place of the
// last line of each:
//  - The level is the first word of a line. A blank line has none, and neither
//    has a line that starts with a space, such as one of a stack trace.
//  - Nothing after the first line with the level FATAL is counted.
/** Each result has exactly three values: `[level: string, count: number, last: string]` is an array with these in it. */
export function tally(files: readonly (readonly string[])[]): [level: string, count: number, last: string][] {
	// A Map keeps a value for each key, in the order in which the keys were first set.
	const seen = new Map<string, [count: number, last: string]>();
	for (const [f, lines] of files.entries()) {
		for (const line of lines) {
			const level = line.split(" ")[0];
			if (level === undefined || level === "") continue;
			// ?.[0] is ?. for a position: undefined if the level is not there yet.
			const count = seen.get(level)?.[0] ?? 0;
			seen.set(level, [count + 1, `${f + 1}:${lines.indexOf(line) + 1}`]);
			if (level === "FATAL") break;
		}
	}
	// [...seen] is an array of the [key, value] pairs in the Map.
	return [...seen].map(([level, [count, last]]) => [level, count, last]);
}
