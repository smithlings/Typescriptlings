// Wrong: counts 24 hours from the start, and the day changes at four in the afternoon
// Caught by: the day changes at midnight in Berlin
const berlin = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" });

/** The day in the town of the cinema, such as "2026-03-06". */
export function dayOf(date: Date): string {
	return berlin.format(date);
}

let current = dayOf(new Date());
setInterval(() => {
	current = dayOf(new Date());
}, 86_400_000).unref();

export function today(): string {
	return current;
}
