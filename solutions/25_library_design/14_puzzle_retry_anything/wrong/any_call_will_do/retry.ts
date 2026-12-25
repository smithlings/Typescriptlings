// Wrong: takes and returns any, so every call compiles
// Caught by: an overloaded function can still be called in both ways
export function withRetry(fn: (...args: any[]) => Promise<any>): (...args: any[]) => Promise<any> {
	return async function (this: unknown, ...args) {
		for (let left = 2; left > 0; left--) {
			try {
				return await fn.apply(this, args);
			} catch {
				// The next try may work.
			}
		}
		return fn.apply(this, args);
	};
}
