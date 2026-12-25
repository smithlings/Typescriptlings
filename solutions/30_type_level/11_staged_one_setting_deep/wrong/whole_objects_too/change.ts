// Wrong: lets a change replace an object by another one
// Caught by: a request with a value of another kind is refused
type Leaf = string | number | boolean;

type NoPlace = "the path leads to no single value in these settings";

/** What is at the end of a path, or a text for the compiler's message if there is no single value. */
type At<T, Path extends readonly unknown[]> = T extends Leaf
	? Path extends readonly []
		? T
		: NoPlace
	: Path extends readonly [infer Key, ...infer Rest]
		? T extends readonly (infer Item)[]
			? Key extends number
				? At<Item, Rest>
				: NoPlace
			: Key extends keyof T
				? At<T[Key], Rest>
				: NoPlace
		: NoPlace;

function put(old: unknown, path: readonly unknown[], value: unknown): unknown {
	const [key, ...rest] = path;
	if (path.length === 0 && typeof value === typeof old && value !== null) return value;
	if (Array.isArray(old)) {
		if (typeof key !== "number" || !Object.hasOwn(old, key)) throw new Error(`the list has no place ${String(key)}`);
		return old.with(key, put(old[key], rest, value));
	}
	if (typeof old === "object" && old !== null) {
		if (typeof key !== "string" || !Object.hasOwn(old, key)) throw new Error(`there is no setting ${String(key)}`);
		return { ...old, [key]: put(Reflect.get(old, key), rest, value) };
	}
	if (path.length > 0) throw new Error(`nothing is inside of ${JSON.stringify(old)}`);
	if (typeof value !== typeof old) throw new Error(`${JSON.stringify(value)} cannot take the place of ${JSON.stringify(old)}`);
	return value;
}

export function change<T, const Path extends readonly (string | number)[]>(settings: T, path: Path, value: At<T, Path>): T {
	return changeFromRequest(settings, path, value);
}

export function changeFromRequest<T>(settings: T, path: unknown, value: unknown): T {
	if (!Array.isArray(path)) throw new Error("the path is no list");
	return put(settings, path, value) as T;
}
