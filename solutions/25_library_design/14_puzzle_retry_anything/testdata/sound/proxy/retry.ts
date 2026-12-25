// Sound: a proxy stands in front of the function and changes only what a call does, so there are no fields to copy and no cast
type AsyncFunction = (...args: never[]) => Promise<unknown>;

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
