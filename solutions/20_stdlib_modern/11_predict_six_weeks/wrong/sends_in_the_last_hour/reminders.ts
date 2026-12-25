// Wrong: less than an hour is left, and that is still before the time
// Caught by: a reminder that is not a whole number of hours away
/**
 * Calls `send` once, when the time `at` has come. Gives back a function that takes the
 * reminder off the list. `at` is always a valid date.
 */
export function remindAt(at: Date, send: () => void): () => void {
	const timer = setInterval(() => check(), 3600_000);
	const check = () => {
		if (at.getTime() - Date.now() < 3600_000) { clearInterval(timer); send(); }
	};
	
	return () => clearInterval(timer);
}
