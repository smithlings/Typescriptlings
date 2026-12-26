// Wrong: looks the line up by its text, which finds the first of two
// Caught by: a line that comes twice has two places
export function tally(files: readonly (readonly string[])[]): [level: string, count: number, last: string][] {
	const seen = new Map<string, [count: number, last: string]>();
	scan: for (const [f, lines] of files.entries()) {
		for (const line of lines) {
			const level = line.split(" ")[0];
			if (level === undefined || level === "") continue;
			const count = seen.get(level)?.[0] ?? 0;
			seen.set(level, [count + 1, `${f + 1}:${lines.indexOf(line) + 1}`]);
			if (level === "FATAL") break scan;
		}
	}
	return [...seen].map(([level, [count, last]]) => [level, count, last]);
}
