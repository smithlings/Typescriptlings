// Wrong: drops the typed this, so the function can be called without its object
// Caught by: a function that needs its object cannot be called without it
export function withRetry<F extends (...args: never[]) => Promise<unknown>>(fn: F): OmitThisParameter<F> {
	async function again(this: unknown, ...args: unknown[]): Promise<unknown> {
		for (let i = 1; ; i++) {
			try {
				return await Reflect.apply(fn, this, args);
			} catch (err) {
				if (i === 3) throw err;
			}
		}
	}
	return Object.assign(again, fn) as unknown as OmitThisParameter<F>;
}
