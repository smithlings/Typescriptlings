// Wrong: the patch at the symptom, a mail handed over in the first hour goes out today
// Caught by: a list that takes until the morning, or until the next night, is no different
/** The time in the salon. Tests bring their own. */
export type Clock = () => Temporal.ZonedDateTime;

export const salonClock: Clock = () => Temporal.Now.zonedDateTimeISO("Europe/Vienna");

/** The reminder arrives on the day before the appointment, so tonight it is about the day after tomorrow. */
export function dayToRemind(clock: Clock): Temporal.PlainDate {
	return clock().toPlainDate().add({ days: 2 });
}

/** Nine o'clock on the next morning. Nobody wants a mail at night. */
export function sendTime(clock: Clock): Temporal.ZonedDateTime {
	const now = clock();
	return now.toPlainDate().add({ days: now.hour < 1 ? 0 : 1 }).toZonedDateTime({ timeZone: now.timeZoneId, plainTime: "09:00" });
}

export function reminderText(name: string, time: string): string {
	return `Dear ${name}, we look forward to seeing you tomorrow at ${time}. If you cannot come, please call us today.`;
}
