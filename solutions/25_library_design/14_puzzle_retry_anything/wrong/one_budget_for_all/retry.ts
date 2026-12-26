// Wrong: counts the failures of all calls together
// Caught by: every call has three tries of its own
type AsyncFunction = (...args: never[]) => Promise<unknown>;

export function withRetry<F extends AsyncFunction>(fn: F): F {
	let left = 2;
	return new Proxy(fn, {
		async apply(target, self, args) {
			for (; left > 0; left--) {
				try {
					return await Reflect.apply(target, self, args);
				} catch {
					// The next try may work.
				}
			}
			return Reflect.apply(target, self, args);
		},
	});
}
