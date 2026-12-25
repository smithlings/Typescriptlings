// Sound: the new function finds the fields through its prototype, so a field that is added to fn later is there too
type AsyncFunction = (...args: never[]) => Promise<unknown>;

export function withRetry<const F extends AsyncFunction>(fn: F): F {
	const again = async function (this: unknown, ...args: never[]): Promise<unknown> {
		let last: unknown;
		for (let i = 0; i < 3; i++) {
			try {
				return await fn.apply(this, args);
			} catch (err) {
				last = err;
			}
		}
		throw last;
	};
	return Object.setPrototypeOf(again, fn) as F;
}
