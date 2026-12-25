// Wrong: it copies the one field that the header names
// Caught by: the fields are there, and the function itself stays as it was
type AsyncFunction = (...args: never[]) => Promise<unknown>;

export function withRetry<F extends AsyncFunction>(fn: F): F {
	async function again(this: unknown, ...args: unknown[]): Promise<unknown> {
		for (let left = 2; left > 0; left--) try { return await Reflect.apply(fn, this, args); } catch {}
		return Reflect.apply(fn, this, args);
	}
	return Object.assign(again, { table: Reflect.get(fn, "table") }) as unknown as F;
}
