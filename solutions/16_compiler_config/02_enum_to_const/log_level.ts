// enum is one of the few TypeScript features that is not only types: it
// generates an object at runtime. Node runs TypeScript by deleting the
// types, so it cannot run an enum, and erasableSyntaxOnly makes the compiler
// refuse it too:
//
//	export enum Status { Active = "active" }
//	// SyntaxError: TypeScript enum is not supported in strip-only mode
//
// Plain JavaScript can do the same job, and a value and a type may share a
// name, so call sites can read as they did with an enum: Status.Active, and
// `status: Status`. Chapter 09 had the pieces.
//
// Done when: log_level.ts runs under Node's type stripping, `LogLevel` is
// both a value and a type with the same four levels and numbers,
// `shouldLog` and `levelName` work, and a number that is not a level is a
// type error.
export const LogLevel = { Debug: 10, Info: 20, Warn: 30, Error: 40 } as const;
export type LogLevel = (typeof LogLevel)[keyof typeof LogLevel];

export function shouldLog(level: LogLevel, minimum: LogLevel): boolean {
	return level >= minimum;
}

export function levelName(level: LogLevel): string {
	return Object.entries(LogLevel).find(([, value]) => value === level)?.[0] ?? String(level);
}
