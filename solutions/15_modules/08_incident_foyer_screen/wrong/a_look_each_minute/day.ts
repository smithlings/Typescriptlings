// Wrong: asks for the day once a minute, so for up to a minute after midnight the old day is shown
// Caught by: the day changes at midnight in Berlin
const berlin = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" });

/** The day in the town of the cinema, such as "2026-03-06". */
export function dayOf(date: Date): string {
	return berlin.format(date);
}

export let today = dayOf(new Date());
setInterval(() => { today = dayOf(new Date()); }, 60_000).unref();
