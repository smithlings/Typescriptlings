// Wrong: a second timer for the rest reaches 49 days and no further
// Caught by: any number of days works, also half a year and a time in the afternoon
const LONGEST = 2 ** 31 - 1;

/**
 * Calls `send` once, when the time `at` has come. Gives back a function that takes the
 * reminder off the list. `at` is always a valid date.
 */
export function remindAt(at: Date, send: () => void): () => void {
	const left = at.getTime() - Date.now();
	let timer = setTimeout(
		() => {
			if (left <= LONGEST) send();
			else timer = setTimeout(send, left - LONGEST);
		},
		Math.min(left, LONGEST),
	);
	return () => clearTimeout(timer);
}
