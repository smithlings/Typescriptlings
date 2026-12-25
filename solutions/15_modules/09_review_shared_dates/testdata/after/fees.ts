import { daysBetween } from "./dates/index.ts";

const PER_DAY = 450;

export function lateFeeCents(due: Date, back: Date): number {
	return Math.max(0, daysBetween(back, due)) * PER_DAY;
}
