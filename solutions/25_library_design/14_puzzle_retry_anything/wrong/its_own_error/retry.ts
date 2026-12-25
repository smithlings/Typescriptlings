// Wrong: throws an error of its own, and nobody reads why the last call failed
// Caught by: it tries three times at most, with the same arguments
type AsyncFunction = (...args: never[]) => Promise<unknown>;

export function withRetry<F extends AsyncFunction>(fn: F): F {
	return new Proxy(fn, {
		async apply(target, self, args) {
			for (let left = 3; left > 0; left--) {
				try {
					return await Reflect.apply(target, self, args);
				} catch {
					// The next try may work.
				}
			}
			throw new Error("failed three times");
		},
	});
}
