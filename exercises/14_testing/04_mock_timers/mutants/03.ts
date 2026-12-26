// uses the first call's arguments instead of the last
/**
 * Returns a function that delays calling fn until waitMs have passed with no
 * further calls. A burst of calls produces one call of fn, waitMs after the
 * last call of the burst, with the last call's arguments.
 */
export function debounce<A extends unknown[]>(fn: (...args: A) => void, waitMs: number): (...args: A) => void {
	let timer: ReturnType<typeof setTimeout> | undefined;
	let first: A | undefined;
	return (...args) => {
		first ??= args;
		clearTimeout(timer);
		timer = setTimeout(() => {
			const use = first ?? args;
			first = undefined;
			fn(...use);
		}, waitMs);
	};
}
