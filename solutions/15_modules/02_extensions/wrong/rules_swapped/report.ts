// Wrong: fixes the imports, but blames the folder import on the missing extension
// Caught by: ANSWER names the rule each import broke
import { HEADING } from "./columns/index.ts";
import { padEnd } from "./format.ts";

export function table(rows: readonly [string, number][]): string {
	const all = [[HEADING.method, HEADING.requests] as const, ...rows];
	return all.map(([name, count]) => `${padEnd(name, 10)}${count}`).join("\n");
}
