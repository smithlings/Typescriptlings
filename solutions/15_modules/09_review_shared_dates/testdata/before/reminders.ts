import { readFileSync } from "node:fs";
import { branch } from "./branch.ts";

const HOLIDAYS: string[] = JSON.parse(readFileSync(new URL("holidays.json", import.meta.url), "utf8"));

function isOpen(day: Date): boolean {
	return day.getUTCDay() !== branch.closedOn && !HOLIDAYS.includes(day.toISOString().slice(0, 10));
}

export function reminder(tool: string, due: Date): string {
	let day = due;
	while (!isOpen(day)) day = new Date(day.getTime() + 24 * 60 * 60 * 1000);
	return `Please bring the ${tool} back to ${branch.name} on ${day.toISOString().slice(0, 10)}`;
}
