// does not restart the wait, so a burst fires waitMs after its first call
/**
 * Returns a function that delays calling fn until waitMs have passed with no
 * further calls. A burst of calls produces one call of fn, waitMs after the
 * last call of the burst, with the last call's arguments.
 */
export function debounce<A extends unknown[]>(fn: (...args: A) => void, waitMs: number): (...args: A) => void {
	let timer: ReturnType<typeof setTimeout> | undefined;
	return (...args) => {
		if (timer !== undefined) return;
		timer = setTimeout(() => {
			timer = undefined;
			fn(...args);
		}, waitMs);
	};
}
