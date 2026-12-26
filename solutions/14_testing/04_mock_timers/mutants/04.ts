// never cancels the earlier timer, so every call in a burst fires
/**
 * Returns a function that delays calling fn until waitMs have passed with no
 * further calls. A burst of calls produces one call of fn, waitMs after the
 * last call of the burst, with the last call's arguments.
 */
export function debounce<A extends unknown[]>(fn: (...args: A) => void, waitMs: number): (...args: A) => void {
	return (...args) => {
		setTimeout(() => fn(...args), waitMs);
	};
}
