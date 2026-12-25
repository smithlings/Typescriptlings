// Wrong: ||= takes a volume of 0 and the beep for missing
// Caught by: the light and the beep are choices too
export interface Settings {
	/** From 0 to 10. At 0 only the light wakes you. */
	volume: number | undefined;
	/** The empty text stands for the beep. */
	station: string | undefined;
	/** When it rings again, in minutes after midnight. Midnight is 0. */
	snooze: number | undefined;
}

export function prepare(settings: Settings): void {
	settings.volume ||= 5;
	settings.station ||= "news";
}
export function stopSnooze(settings: Settings): void {
	if (settings.snooze !== undefined) settings.snooze = undefined;
}
