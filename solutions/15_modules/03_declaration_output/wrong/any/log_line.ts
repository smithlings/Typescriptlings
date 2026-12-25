// Wrong: writes the fields down as any, so the declaration promises nothing about them
// Caught by: log_line.test.ts TS2578
export const LEVELS = ["debug", "info", "warn", "error"] as const;

export interface LogLine {
	// biome-ignore lint/suspicious/noExplicitAny: the mistake this file shows
	at: any;
	// biome-ignore lint/suspicious/noExplicitAny: the mistake this file shows
	level: any;
	message: string;
}

export const MAX_BYTES: number = 8 * 1024;

export function parseLine(line: string): LogLine {
	const fields = line.split(" ");
	const level = LEVELS.find((l) => l === fields[1]);
	return { at: fields[0] ?? "", level, message: fields.slice(2).join(" ") };
}

export const BLANK: LogLine = parseLine("");
