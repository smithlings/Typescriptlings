// Wrong: the function that is given back knows only the first of the timers
// Caught by: a reminder can be taken off the list on any day
const DAY = 24 * 60 * 60 * 1000;

/**
 * Calls `send` once, when the time `at` has come. Gives back a function that takes the
 * reminder off the list. `at` is always a valid date.
 */
export function remindAt(at: Date, send: () => void): () => void {
	let first: ReturnType<typeof setTimeout> | undefined;
	const look = (): void => {
		const left = at.getTime() - Date.now();
		if (left <= 0) send();
		else {
			const timer = setTimeout(look, Math.min(left, DAY));
			first ??= timer;
		}
	};
	look();
	return () => clearTimeout(first);
}
