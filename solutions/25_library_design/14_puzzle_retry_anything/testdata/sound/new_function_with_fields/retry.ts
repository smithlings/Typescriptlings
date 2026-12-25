// Sound: copies the descriptors of all fields, so name and length are those of fn too
type AsyncFunction = (...args: never[]) => Promise<unknown>;

export function withRetry<F extends AsyncFunction>(fn: F): F {
	async function again(this: unknown, ...args: unknown[]): Promise<unknown> {
		for (let left = 2; left > 0; left--) {
			try {
				return await Reflect.apply(fn, this, args);
			} catch {
				// The next try may work.
			}
		}
		return Reflect.apply(fn, this, args);
	}
	return Object.defineProperties(again, Object.getOwnPropertyDescriptors(fn)) as unknown as F;
}
