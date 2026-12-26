// Wrong: nine and a half hours after 23:30 is ten o'clock when the clocks change, and a late start sends late
// Caught by: a night that starts later is no different
/** The time in the salon. Tests bring their own. */
export type Clock = () => Temporal.ZonedDateTime;

export const salonClock: Clock = () => Temporal.Now.zonedDateTimeISO("Europe/Vienna");

/** The reminder arrives on the day before the appointment, so tonight it is about the day after tomorrow. */
export function dayToRemind(now: Temporal.ZonedDateTime): Temporal.PlainDate {
	return now.toPlainDate().add({ days: 2 });
}

/** Nine o'clock on the next morning. Nobody wants a mail at night. */
export function sendTime(now: Temporal.ZonedDateTime): Temporal.ZonedDateTime {
	return now.toPlainDate().add({ days: 1 }).toZonedDateTime({ timeZone: now.timeZoneId, plainTime: "09:00" });
}

export function reminderText(name: string, time: string): string {
	return `Dear ${name}, we look forward to seeing you tomorrow at ${time}. If you cannot come, please call us today.`;
}
