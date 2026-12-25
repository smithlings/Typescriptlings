// Wrong: starts everything anew on each day, also the seats
// Caught by: on Saturday the screen has the films of Saturday, and the seats sold on Friday stay sold
const berlin = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" });

/** The day in the town of the cinema, such as "2026-03-06". */
export function dayOf(date: Date): string {
	return berlin.format(date);
}

export function today(): string {
	return dayOf(new Date());
}
