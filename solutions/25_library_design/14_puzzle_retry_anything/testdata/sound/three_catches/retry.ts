// Sound: two catches in a row in place of a loop; the async function in the middle turns an early throw into a rejection
type AsyncFunction = (...args: never[]) => Promise<unknown>;

export function withRetry<F extends AsyncFunction>(fn: F): F {
	const again = function (this: unknown, ...args: unknown[]): Promise<unknown> {
		const once = async (): Promise<unknown> => Reflect.apply(fn, this, args);
		return once().catch(once).catch(once);
	};
	return Object.assign(again, fn) as unknown as F;
}
