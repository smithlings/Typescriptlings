// I AM NOT DONE

// A radio alarm keeps its settings in an object. It looks like any other object, but
// each assignment to one of its fields is stored in the device, and people hear
// that as a click.
//
// At six in the morning `prepare` fills in what is missing. It gets every value right,
// and still the radio clicks twice before it plays, every day.
//
// Some operators can be joined with the equals sign. `a += b` is the one that everybody
// knows. This one assigns only if there is something falsy on the left:
//
//	guest.name ||= "nobody";
//
// TODO:
//  1. Find the assignments that store what is there already.
//  2. Let them happen only when something has to change.
//
// Done when: `prepare` sets a missing volume to 5 and a missing station to "news",
// and `stopSnooze` removes the snooze time. Neither of them assigns to a field that
// is right already. The comments in `Settings` say what each value means.
export interface Settings {
	/** From 0 to 10. At 0 only the light wakes you. */
	volume: number | undefined;
	/** The empty text stands for the beep. */
	station: string | undefined;
	/** When it rings again, in minutes after midnight. Midnight is 0. */
	snooze: number | undefined;
}

/** `void`: this function returns nothing. */
export function prepare(settings: Settings): void {
	settings.volume = settings.volume ?? 5;
	settings.station = settings.station ?? "news";
}

export function stopSnooze(settings: Settings): void {
	settings.snooze = undefined;
}
