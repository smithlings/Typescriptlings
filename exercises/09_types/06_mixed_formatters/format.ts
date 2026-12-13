// I AM NOT DONE

// Log records come in from several sources as unknown. Each format is a
// function chosen by name from a table, and the names are a union taken from
// the table itself.
//
// TODO:
//  1. Use satisfies on the table so Format is its exact keys (03).
//  2. Write isRecord as a type predicate and use it before formatting (02).
export interface LogRecord {
	level: string;
	msg: string;
}

export function isRecord(value: unknown): boolean {
	return (
		typeof value === "object" &&
		value !== null &&
		"level" in value &&
		typeof value.level === "string" &&
		"msg" in value &&
		typeof value.msg === "string"
	);
}

export const formats = {
	text: (r: LogRecord) => `${r.level.toUpperCase()} ${r.msg}`,
	json: (r: LogRecord) => JSON.stringify(r),
	logfmt: (r: LogRecord) => `level=${r.level} msg=${JSON.stringify(r.msg)}`,
} as Record<string, (r: LogRecord) => string>;

export type Format = keyof typeof formats;

export function render(value: unknown, format: Format): string {
	return isRecord(value) ? formats[format](value) : `UNPARSEABLE ${JSON.stringify(value)}`;
}
