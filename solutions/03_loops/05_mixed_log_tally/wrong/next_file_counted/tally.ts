// Wrong: leaves only the inner loop at FATAL
// Caught by: nothing after FATAL is counted, in this file or the next
export function tally(files: readonly (readonly string[])[]): [level: string, count: number, last: string][] {
	const seen = new Map<string, [count: number, last: string]>();
	for (const [f, lines] of files.entries()) {
		for (const [i, line] of lines.entries()) {
			const level = line.split(" ")[0];
			if (level === undefined || level === "") continue;
			const count = seen.get(level)?.[0] ?? 0;
			seen.set(level, [count + 1, `${f + 1}:${i + 1}`]);
			if (level === "FATAL") break;
		}
	}
	return [...seen].map(([level, [count, last]]) => [level, count, last]);
}
