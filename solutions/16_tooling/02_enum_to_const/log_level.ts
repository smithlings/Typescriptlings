// enum is one of the few TypeScript features that is not just types: it
// generates an object at runtime. Node cannot run it by stripping types, and
// erasableSyntaxOnly makes the compiler refuse it.
//
// An object `as const` plus a type of its values does the same job in plain
// JavaScript:
//
//	export const Status = { Active: "active", Banned: "banned" } as const;
//	export type Status = (typeof Status)[keyof typeof Status];
//
// The value and the type share a name, so call sites read the same as with
// an enum: Status.Active, and `status: Status`.
//
// TODO:
//  1. Rewrite the enum as an `as const` object and a type of the same name.
export const LogLevel = { Debug: 10, Info: 20, Warn: 30, Error: 40 } as const;
export type LogLevel = (typeof LogLevel)[keyof typeof LogLevel];

export function shouldLog(level: LogLevel, minimum: LogLevel): boolean {
	return level >= minimum;
}

export function levelName(level: LogLevel): string {
	return Object.entries(LogLevel).find(([, value]) => value === level)?.[0] ?? String(level);
}
