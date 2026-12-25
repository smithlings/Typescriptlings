// Wrong: the cast says that the fields are there, and they are not
// Caught by: the fields are there, and the function itself stays as it was
type AsyncFunction = (...args: never[]) => Promise<unknown>;

export function withRetry<F extends AsyncFunction>(fn: F): F {
	return async function (this: unknown, ...args: unknown[]) {
		for (let left = 2; left > 0; left--) {
			try {
				return await Reflect.apply(fn, this, args);
			} catch {
				// The next try may work.
			}
		}
		return Reflect.apply(fn, this, args);
	} as unknown as F;
}
