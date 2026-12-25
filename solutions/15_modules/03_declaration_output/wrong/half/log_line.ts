// Wrong: annotates the function and leaves the constants to inference
// Caught by: the compiler can write log_line.d.ts from log_line.ts alone
export const LEVELS = ["debug", "info", "warn", "error"] as const;

export interface LogLine {
	at: string;
	level: (typeof LEVELS)[number] | undefined;
	message: string;
}

export const MAX_BYTES = 8 * 1024;

export function parseLine(line: string): LogLine {
	const fields = line.split(" ");
	const level = LEVELS.find((l) => l === fields[1]);
	return { at: fields[0] ?? "", level, message: fields.slice(2).join(" ") };
}

export const BLANK = parseLine("");
