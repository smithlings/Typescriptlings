// Wrong: looks the line up by its text from the end, which finds one after the crash
// Caught by: a line that comes again after FATAL does not change the last place
export function tally(files: readonly (readonly string[])[]): [level: string, count: number, last: string][] {
	const seen = new Map<string, [count: number, last: string]>();
	scan: for (const [f, lines] of files.entries()) {
		for (const line of lines) {
			const level = line.split(" ")[0];
			if (level === undefined || level === "") continue;
			const count = seen.get(level)?.[0] ?? 0;
			seen.set(level, [count + 1, `${f + 1}:${lines.lastIndexOf(line) + 1}`]);
			if (level === "FATAL") break scan;
		}
	}
	return [...seen].map(([level, [count, last]]) => [level, count, last]);
}
