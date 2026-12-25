// Wrong: sends it, and sends it again at the next look
// Caught by: Mr Okafor's SMS goes out in 41 days, and only once
const DAY = 24 * 60 * 60 * 1000;

/**
 * Calls `send` once, when the time `at` has come. Gives back a function that takes the
 * reminder off the list. `at` is always a valid date.
 */
export function remindAt(at: Date, send: () => void): () => void {
	const timer = setInterval(() => {
		if (Date.now() >= at.getTime()) send();
	}, DAY / 24);
	return () => clearInterval(timer);
}
