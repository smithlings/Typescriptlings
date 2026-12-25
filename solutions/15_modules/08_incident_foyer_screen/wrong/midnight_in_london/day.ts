// Wrong: takes the day in UTC, and between midnight and one o'clock the screen is a day behind
// Caught by: the day changes at midnight in Berlin
const berlin = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" });

/** The day in the town of the cinema, such as "2026-03-06". */
export function dayOf(date: Date): string {
	return berlin.format(date);
}

export function today(): string {
	return new Date().toISOString().slice(0, 10);
}
