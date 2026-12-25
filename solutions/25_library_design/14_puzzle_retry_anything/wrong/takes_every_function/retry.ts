// Wrong: takes functions without a promise too, and their type is a lie afterwards
// Caught by: a function without a promise is refused
type AsyncFunction = (...args: never[]) => unknown;

export function withRetry<F extends AsyncFunction>(fn: F): F {
	return new Proxy(fn, {
		async apply(target, self, args) {
			for (let left = 2; left > 0; left--) {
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
