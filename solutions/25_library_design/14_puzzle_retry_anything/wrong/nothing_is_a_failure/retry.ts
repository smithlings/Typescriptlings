// Wrong: tries again when the answer is empty
// Caught by: an answer of nothing is an answer
type AsyncFunction = (...args: never[]) => Promise<unknown>;

export function withRetry<F extends AsyncFunction>(fn: F): F {
	return new Proxy(fn, {
		async apply(target, self, args) {
			for (let left = 2; left > 0; left--) {
				try {
					const answer = await Reflect.apply(target, self, args);
					if (answer) return answer;
				} catch {
					// The next try may work.
				}
			}
			return Reflect.apply(target, self, args);
		},
	});
}
