// Wrong: trims the line first, so a line of a stack trace has the level "at"
// Caught by: an indented line has no level
export function tally(files: readonly (readonly string[])[]): [level: string, count: number, last: string][] {
	const seen = new Map<string, [count: number, last: string]>();
	scan: for (const [f, lines] of files.entries()) {
		for (const [i, line] of lines.entries()) {
			const level = line.trim().split(" ")[0];
			if (level === undefined || level === "") continue;
			const count = seen.get(level)?.[0] ?? 0;
			seen.set(level, [count + 1, `${f + 1}:${i + 1}`]);
			if (level === "FATAL") break scan;
		}
	}
	return [...seen].map(([level, [count, last]]) => [level, count, last]);
}
