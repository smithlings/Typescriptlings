import { readFileSync } from "node:fs";
import { branch } from "../branch.ts";
import { addDays, dayOf } from "./days.ts";

/** A day as text, such as "2026-12-24". */
export type Day = string;

const HOLIDAYS: Day[] = JSON.parse(readFileSync(new URL("../holidays.json", import.meta.url), "utf8"));
const CLOSED_ON = branch.closedOn;

export function isOpen(date: Date): boolean {
	return date.getUTCDay() !== CLOSED_ON && !HOLIDAYS.includes(dayOf(date));
}

/** The date itself if the shop is open then, or the next day on which it is. */
export function nextOpenDay(date: Date): Date {
	let day = date;
	while (!isOpen(day)) day = addDays(day, 1);
	return day;
}
