// Wrong: change makes every part new, only changeFromRequest shares
// Caught by: stage 2: change does what changeFromRequest does
type Leaf = string | number | boolean;
type Key<T> = T extends readonly unknown[] ? number : T extends object ? keyof T & string : never;
type NoPlace = "the path leads to no single value in these settings";
type Check<T, P extends readonly unknown[]> = P extends readonly [infer K, ...infer R]
	? T extends Leaf ? NoPlace : K extends Key<T> ? Check<T[K & keyof T], R> : NoPlace
	: P extends readonly [] ? T : NoPlace;
type Value<T, P extends readonly unknown[]> = [Check<T, P>] extends [Leaf] ? Check<T, P> : NoPlace;

export function change<T, const P extends readonly (string | number)[]>(settings: T, path: P, value: Value<T, P>): T {
	return changeFromRequest(structuredClone(settings), path, value);
}

export function changeFromRequest<T>(settings: T, path: unknown, value: unknown): T {
	if (!Array.isArray(path)) throw new Error("a path is a list");
	const put = (place: unknown, keys: readonly unknown[]): unknown => {
		if (keys.length === 0) {
			if (!["string", "number", "boolean"].includes(typeof place) || typeof place !== typeof value) throw new Error("no such value");
			return value;
		}
		const [key, ...rest] = keys;
		if (Array.isArray(place)) {
			if (typeof key !== "number" || !Object.hasOwn(place, key)) throw new Error("no such place");
			return place.with(key, put(place[key], rest));
		}
		if (typeof place !== "object" || place === null || typeof key !== "string" || !Object.hasOwn(place, key)) throw new Error("no such place");
		return { ...place, [key]: put(Reflect.get(place, key), rest) };
	};
	return put(settings, path) as T;
}
