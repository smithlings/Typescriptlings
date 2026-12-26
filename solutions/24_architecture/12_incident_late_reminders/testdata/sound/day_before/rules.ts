// Sound: takes the time from the day of the appointment and not from the moment when the job runs, so the rule reads as the practice would say it
/** The time in the salon. Tests bring their own. */
export type Clock = () => Temporal.ZonedDateTime;

export const salonClock: Clock = () => Temporal.Now.zonedDateTimeISO("Europe/Vienna");

/** The reminder arrives on the day before the appointment, so tonight it is about the day after tomorrow. */
export function dayToRemind(clock: Clock): Temporal.PlainDate {
	return clock().toPlainDate().add({ days: 2 });
}

/** Nine o'clock on the next morning. Nobody wants a mail at night. */
export function sendTime(day: Temporal.PlainDate): Temporal.ZonedDateTime {
	return day.subtract({ days: 1 }).toZonedDateTime({ timeZone: "Europe/Vienna", plainTime: "09:00" });
}

export function reminderText(name: string, time: string): string {
	return `Dear ${name}, we look forward to seeing you tomorrow at ${time}. If you cannot come, please call us today.`;
}
