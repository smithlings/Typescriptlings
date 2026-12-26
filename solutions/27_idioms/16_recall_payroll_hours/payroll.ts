// Before payroll closes, the office manager runs a summary of the week: the
// hours each person logged in the time tracker, in the order of the staff
// list, and the total. The tracker answers each person's request on its own.
//
// With 4 people the summary came back at once. Now that the company has 60,
// it takes over a minute, though the tracker answers any request in about a
// second.
//
// Done when: `weeklyHours` returns one `PersonHours` line per person in
// staff-list order plus the total, from a `TimeTracker`, and fails if any
// request fails.
export interface TimeTracker {
	hoursLogged(person: string, week: string): Promise<number>;
}

export interface PersonHours {
	person: string;
	hours: number;
}

export async function weeklyHours(
	tracker: TimeTracker,
	staff: readonly string[],
	week: string,
): Promise<{ lines: PersonHours[]; total: number }> {
	const hours = await Promise.all(staff.map((person) => tracker.hoursLogged(person, week)));
	const lines = staff.map((person, i) => ({ person, hours: hours[i] ?? 0 }));
	const total = lines.reduce((sum, line) => sum + line.hours, 0);
	return { lines, total };
}
