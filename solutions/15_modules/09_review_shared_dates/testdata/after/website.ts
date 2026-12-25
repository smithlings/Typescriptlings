import { daysBetween } from "./dates/index.ts";

export function whenBack(tool: string, today: Date, due: Date): string {
	const days = daysBetween(today, due);
	return days <= 0 ? `The ${tool} comes back today` : `The ${tool} is back in ${days} days`;
}
