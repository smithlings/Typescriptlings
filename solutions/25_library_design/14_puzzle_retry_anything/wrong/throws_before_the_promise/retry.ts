// Wrong: .catch only sees a rejected promise, not a function that throws before it has one
// Caught by: a failure is a failure, whatever it looks like
type AsyncFunction = (...args: never[]) => Promise<unknown>;

export function withRetry<F extends AsyncFunction>(fn: F): F {
	return new Proxy(fn, {
		apply(target, self, args) {
			const attempt = (left: number): Promise<unknown> =>
				Reflect.apply(target, self, args).catch((err: unknown) => {
					if (left === 1) throw err;
					return attempt(left - 1);
				});
			return attempt(3);
		},
	});
}
