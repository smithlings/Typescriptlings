// Wrong: stops at any line that contains FATAL
// Caught by: the word FATAL in a message is not a crash
export function tally(files: readonly (readonly string[])[]): [level: string, count: number, last: string][] {
	const seen = new Map<string, [count: number, last: string]>();
	scan: for (const [f, lines] of files.entries()) {
		for (const [i, line] of lines.entries()) {
			const level = line.split(" ")[0];
			if (level === undefined || level === "") continue;
			const count = seen.get(level)?.[0] ?? 0;
			seen.set(level, [count + 1, `${f + 1}:${i + 1}`]);
			if (line.includes("FATAL")) break scan;
		}
	}
	return [...seen].map(([level, [count, last]]) => [level, count, last]);
}
