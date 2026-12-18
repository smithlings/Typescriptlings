// Date is one instant counted in milliseconds. Calendar questions ("same
// time tomorrow", "one month later") are not millisecond questions, and
// turning them into milliseconds answers a different question.
//
// Temporal, built into Node 26, keeps the calendar and the time zone with the
// value and does calendar arithmetic:
//
//	zoned.add({ hours: 2 });       // two hours later, in the same zone
//	plainDate.add({ years: 1 });   // the same date next year
//	plainDate.until(other).days;   // whole days between two dates
//
// Use ZonedDateTime for things people schedule in a place, PlainDate for
// dates without a time (birthdays, renewals), and Instant for timestamps.
//
// Done when: `nextOccurrence` gives the same wall-clock time on the next day
// in the meeting's zone, and `renewsOn` gives the date some months later,
// clamped to the end of a shorter month.
/** The same wall-clock time on the next day, in the meeting's time zone. */
export function nextOccurrence(at: Temporal.ZonedDateTime): Temporal.ZonedDateTime {
	return at.add({ days: 1 });
}

/** The date a subscription renews, months after it started. Short months clamp. */
export function renewsOn(start: Temporal.PlainDate, months: number): Temporal.PlainDate {
	return start.add({ months });
}
