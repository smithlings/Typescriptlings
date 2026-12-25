// Wrong: arguments and result as two type parameters, and of two overloads only the last is left
// Caught by: an overloaded function can still be called in both ways
export function withRetry<A extends unknown[], R>(fn: (...args: A) => Promise<R>): (...args: A) => Promise<R> {
	return async (...args) => {
		for (let left = 2; left > 0; left--) {
			try {
				return await fn(...args);
			} catch {
				// The next try may work.
			}
		}
		return fn(...args);
	};
}
