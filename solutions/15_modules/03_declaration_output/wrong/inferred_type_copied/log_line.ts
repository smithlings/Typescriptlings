// Wrong: writes down the inferred type, fields included
// Caught by: log_line.test.ts TS2322
export const LEVELS = ["debug", "info", "warn", "error"] as const;

export interface LogLine {
	at: string;
	level: (typeof LEVELS)[number] | undefined;
	message: string;
	fields: string[];
}

export const MAX_BYTES: number = 8 * 1024;

export function parseLine(line: string): LogLine {
	const fields = line.split(" ");
	const level = LEVELS.find((l) => l === fields[1]);
	return { at: fields[0] ?? "", level, message: fields.slice(2).join(" "), fields };
}

export const BLANK: LogLine = parseLine("");
