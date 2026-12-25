import { branch } from "./branch.ts";
import { dayOf, nextOpenDay } from "./dates/index.ts";

export function reminder(tool: string, due: Date): string {
	return `Please bring the ${tool} back to ${branch.name} on ${dayOf(nextOpenDay(due))}`;
}
