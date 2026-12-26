// Wrong: 25 minutes are rounded to no hours, and the SMS is early
// Caught by: a reminder that is not a whole number of hours away
/**
 * Calls `send` once, when the time `at` has come. Gives back a function that takes the
 * reminder off the list. `at` is always a valid date.
 */
export function remindAt(at: Date, send: () => void): () => void {
	const timer = setInterval(() => check(), 3600_000);
	const check = () => {
		if (Math.round((at.getTime() - Date.now()) / 3600_000) <= 0) { clearInterval(timer); send(); }
	};
	
	return () => clearInterval(timer);
}
