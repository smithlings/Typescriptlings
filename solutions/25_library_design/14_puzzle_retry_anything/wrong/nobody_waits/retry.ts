// Wrong: returns the promise from the try, so the catch never sees it fail
// Caught by: it tries three times at most, with the same arguments
type AsyncFunction = (...args: never[]) => Promise<unknown>;

export function withRetry<F extends AsyncFunction>(fn: F): F {
	return new Proxy(fn, {
		async apply(target, self, args) {
			for (let left = 2; left > 0; left--) {
				try {
					return Reflect.apply(target, self, args);
				} catch {
					// The next try may work.
				}
			}
			return Reflect.apply(target, self, args);
		},
	});
}
