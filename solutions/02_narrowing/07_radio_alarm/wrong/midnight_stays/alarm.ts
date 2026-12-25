// Wrong: a snooze time of 0 is falsy, so the one at midnight is never removed
// Caught by: a snooze time is removed
export interface Settings {
	/** From 0 to 10. At 0 only the light wakes you. */
	volume: number | undefined;
	/** The empty text stands for the beep. */
	station: string | undefined;
	/** When it rings again, in minutes after midnight. Midnight is 0. */
	snooze: number | undefined;
}

export function prepare(settings: Settings): void {
	settings.volume ??= 5;
	settings.station ??= "news";
}
export function stopSnooze(settings: Settings): void {
	if (settings.snooze) settings.snooze = undefined;
}
