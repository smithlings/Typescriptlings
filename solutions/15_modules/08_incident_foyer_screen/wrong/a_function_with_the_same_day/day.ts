// Wrong: today is a function now, and returns the value from the start
// Caught by: the day changes at midnight in Berlin
const berlin = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" });

/** The day in the town of the cinema, such as "2026-03-06". */
export function dayOf(date: Date): string {
	return berlin.format(date);
}

const started = new Date();

export function today(): string {
	return dayOf(started);
}
