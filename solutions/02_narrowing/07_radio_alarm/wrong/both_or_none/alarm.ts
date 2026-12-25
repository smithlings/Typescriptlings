// Wrong: one missing field makes it assign both
// Caught by: what is missing is filled in, with one click each
export interface Settings {
	/** From 0 to 10. At 0 only the light wakes you. */
	volume: number | undefined;
	/** The empty text stands for the beep. */
	station: string | undefined;
	/** When it rings again, in minutes after midnight. Midnight is 0. */
	snooze: number | undefined;
}

export function prepare(settings: Settings): void {
	if (settings.volume === undefined || settings.station === undefined) {
		settings.volume = settings.volume ?? 5;
		settings.station = settings.station ?? "news";
	}
}
export function stopSnooze(settings: Settings): void {
	if (settings.snooze !== undefined) settings.snooze = undefined;
}
