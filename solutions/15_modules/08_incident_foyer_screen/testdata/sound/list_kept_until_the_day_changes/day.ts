// Sound: keeps heading and films until the day is another one. With thousands of films that saves work, and with seven it is one more thing to get wrong
const berlin = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" });

/** The day in the town of the cinema, such as "2026-03-06". */
export function dayOf(date: Date): string {
	return berlin.format(date);
}

export function today(): string {
	return dayOf(new Date());
}
