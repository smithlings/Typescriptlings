// Count log lines by level, in the order levels first appear, and stop at the
// first FATAL line: nothing after a crash is trustworthy.
//
//	tally(["INFO a", "WARN b", "INFO c"]) // [["INFO", 2], ["WARN", 1]]
//
// TODO:
//  1. Keep the loop over the lines' values (01).
//  2. Skip lines that have no level.
//  3. Stop the scan at FATAL, after counting it (03).
//
// Done when: `tally` counts levels in first-seen order, skips blank lines, and
// counts nothing after the first FATAL.
export function tally(lines: readonly string[]): [string, number][] {
	const counts = new Map<string, number>();
	for (const line of lines) {
		const level = line.split(" ")[0];
		if (level === undefined || level === "") continue;
		counts.set(level, (counts.get(level) ?? 0) + 1);
		if (level === "FATAL") break;
	}
	return [...counts.entries()];
}
