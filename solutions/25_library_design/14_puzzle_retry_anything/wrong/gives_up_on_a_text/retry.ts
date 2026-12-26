// Wrong: only an Error counts as a failure, and a promise can be rejected with anything
// Caught by: a failure is a failure, whatever it looks like
type AsyncFunction = (...args: never[]) => Promise<unknown>;

export function withRetry<F extends AsyncFunction>(fn: F): F {
	return new Proxy(fn, {
		async apply(target, self, args) {
			for (let left = 2; left > 0; left--) {
				try {
					return await Reflect.apply(target, self, args);
				} catch (err) {
					if (!(err instanceof Error)) throw err;
					// The next try may work.
				}
			}
			return Reflect.apply(target, self, args);
		},
	});
}
