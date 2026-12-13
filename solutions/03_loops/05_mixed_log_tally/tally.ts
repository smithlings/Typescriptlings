// Count log lines by level, in the order levels first appear, and stop at
// the first FATAL line: nothing after a crash is trustworthy.
//
//	tally(["INFO a", "WARN b", "INFO c"]) // [["INFO", 2], ["WARN", 1]]
//
// TODO:
//  1. Loop over the lines' values (01).
//  2. A line with no level is skipped. Use ?? when reading the count (02_narrowing).
//  3. Stop the loop at FATAL, after counting it.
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
