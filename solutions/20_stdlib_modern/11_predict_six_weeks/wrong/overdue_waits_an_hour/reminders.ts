// Wrong: the first look is an hour away, also for a time that is over
// Caught by: a time that is over already is sent at once
/**
 * Calls `send` once, when the time `at` has come. Gives back a function that takes the
 * reminder off the list. `at` is always a valid date.
 */
export function remindAt(at: Date, send: () => void): () => void {
	const timer = setInterval(() => check(), 3600_000);
	const check = () => {
		if (Date.now() >= at.getTime()) { clearInterval(timer); send(); }
	};
	
	return () => clearInterval(timer);
}
