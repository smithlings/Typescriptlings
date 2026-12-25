// Wrong: calls fn without the object, and a method reads a field of undefined
// Caught by: the function gets the object that it was called on
type AsyncFunction = (...args: never[]) => Promise<unknown>;

export function withRetry<F extends AsyncFunction>(fn: F): F {
	return new Proxy(fn, {
		async apply(target, _self, args) {
			for (let left = 2; left > 0; left--) {
				try {
					return await Reflect.apply(target, undefined, args);
				} catch {
					// The next try may work.
				}
			}
			return Reflect.apply(target, undefined, args);
		},
	});
}
