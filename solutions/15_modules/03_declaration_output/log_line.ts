// When you publish a package, other people's compilers do not read your code.
// They read the .d.ts files written from it, which hold the types of
// everything you export. Where you did not write a type down, the compiler
// writes the one it infers, with every detail of today's code in it, and that
// becomes a promise.
//
// With isolatedDeclarations the compiler, or a faster tool, writes each .d.ts
// from one file alone, without inferring anything. What the text does not say
// is then an error:
//
//	export const host = "127.0.0.1"; // the value says what it is
//	export const port = readPort(); // TS9010: what does readPort return?
//
// This module is part of a log package. `fields` was added to debug the
// parser; no user of the package should see it or come to depend on it.
//
// Done when: the compiler can write log_line.d.ts from this file alone, and
// `parseLine`, `BLANK` and `MAX_BYTES` keep their values and have types that
// promise at, level (one of `LEVELS`, or undefined) and message, and no more.
export const LEVELS = ["debug", "info", "warn", "error"] as const;

export interface LogLine {
	at: string;
	level: (typeof LEVELS)[number] | undefined;
	message: string;
}

export const MAX_BYTES: number = 8 * 1024;

export function parseLine(line: string): LogLine {
	const fields = line.split(" ");
	const level = LEVELS.find((l) => l === fields[1]);
	return { at: fields[0] ?? "", level, message: fields.slice(2).join(" ") };
}

export const BLANK: LogLine = parseLine("");
