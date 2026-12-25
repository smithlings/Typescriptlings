// Sound: today stays a name without brackets, and a getter asks for the day each time it is read
const berlin = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" });

/** The day in the town of the cinema, such as "2026-03-06". */
export function dayOf(date: Date): string {
	return berlin.format(date);
}

export const calendar = {
	get today() {
		return dayOf(new Date());
	},
};
