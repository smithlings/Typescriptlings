// I AM NOT DONE

// Date is one instant counted in milliseconds. Calendar questions ("same
// time tomorrow", "one month later") are not millisecond questions: a day
// across a daylight saving change is 23 or 25 hours, and months have
// different lengths. Adding 86_400_000 ms gets both wrong.
//
// Temporal, built into Node 26, keeps the calendar and the time zone with
// the value and does calendar arithmetic:
//
//	zoned.add({ days: 1 });              // same wall-clock time tomorrow
//	Temporal.PlainDate.from("2026-01-31").add({ months: 1 }); // 2026-02-28
//
// Use ZonedDateTime for things people schedule in a place, PlainDate for
// dates without a time (birthdays, renewals), and Instant for timestamps.
//
// TODO:
//  1. Do both calculations with Temporal's add, not milliseconds or Date.
/** The same wall-clock time on the next day, in the meeting's time zone. */
export function nextOccurrence(at: Temporal.ZonedDateTime): Temporal.ZonedDateTime {
	return Temporal.Instant.fromEpochMilliseconds(at.epochMilliseconds + 24 * 60 * 60 * 1000).toZonedDateTimeISO(at.timeZoneId);
}

/** The date a subscription renews, months after it started. Short months clamp. */
export function renewsOn(start: Temporal.PlainDate, months: number): Temporal.PlainDate {
	const d = new Date(`${start.toString()}T00:00:00Z`);
	d.setUTCMonth(d.getUTCMonth() + months);
	return Temporal.PlainDate.from(d.toISOString().slice(0, 10));
}
