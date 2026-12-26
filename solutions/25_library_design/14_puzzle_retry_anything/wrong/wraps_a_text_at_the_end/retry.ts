// Wrong: a text that is thrown comes to the caller as an Error
// Caught by: a failure is a failure, whatever it looks like
type AsyncFunction = (...args: never[]) => Promise<unknown>;

export function withRetry<F extends AsyncFunction>(fn: F): F {
	async function again(this: unknown, ...args: never[]): Promise<unknown> {
		for (let left = 2; left > 0; left--) {
			try {
				return await fn.apply(this, args);
			} catch {
				// The next try may work.
			}
		}
		try {
			return await fn.apply(this, args);
		} catch (error) {
			throw error instanceof Error ? error : new Error(String(error));
		}
	}
	return Object.assign(again, fn) as unknown as F;
}
