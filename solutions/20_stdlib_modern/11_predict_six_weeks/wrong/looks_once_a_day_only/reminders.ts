// Wrong: finds it at the next daily look, up to a day late
// Caught by: any number of days works, also half a year and a time in the afternoon
const DAY = 24 * 60 * 60 * 1000;

/**
 * Calls `send` once, when the time `at` has come. Gives back a function that takes the
 * reminder off the list. `at` is always a valid date.
 */
export function remindAt(at: Date, send: () => void): () => void {
	let timer: ReturnType<typeof setTimeout> | undefined;
	const look = (): void => {
		const left = at.getTime() - Date.now();
		if (left <= 0) send();
		else timer = setTimeout(look, DAY);
	};
	look();
	return () => clearTimeout(timer);
}
