import type { Day } from "./open.ts";

const DAY_MS = 24 * 60 * 60 * 1000;

/** The days from one midnight in UTC to another. It reads like `later - earlier`. */
export function daysBetween(later: Date, earlier: Date): number {
	return (later.getTime() - earlier.getTime()) / DAY_MS;
}

export function addDays(date: Date, days: number): Date {
	return new Date(date.getTime() + days * DAY_MS);
}

export function dayOf(date: Date): Day {
	return date.toISOString().slice(0, 10);
}
