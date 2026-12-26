// calls fn straight away instead of waiting
/**
 * Returns a function that delays calling fn until waitMs have passed with no
 * further calls. A burst of calls produces one call of fn, waitMs after the
 * last call of the burst, with the last call's arguments.
 */
export function debounce<A extends unknown[]>(fn: (...args: A) => void, waitMs: number): (...args: A) => void {
	let timer: ReturnType<typeof setTimeout> | undefined;
	return (...args) => {
		clearTimeout(timer);
		fn(...args);
		timer = setTimeout(() => {}, waitMs);
	};
}
