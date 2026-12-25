// Wrong: the longest delay, and then it sends more than two weeks early
// Caught by: Mr Okafor's SMS goes out in 41 days, and only once
/**
 * Calls `send` once, when the time `at` has come. Gives back a function that takes the
 * reminder off the list. `at` is always a valid date.
 */
export function remindAt(at: Date, send: () => void): () => void {
	const timer = setTimeout(send, Math.min(at.getTime() - Date.now(), 2 ** 31 - 1));
	return () => clearTimeout(timer);
}
