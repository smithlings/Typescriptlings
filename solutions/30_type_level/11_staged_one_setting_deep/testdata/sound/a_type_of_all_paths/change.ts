// Sound: a type lists every path, down to seven steps, and the editor offers them
type Leaf = string | number | boolean;
type Steps = readonly unknown[];
type Paths<T, Depth extends Steps = []> = Depth["length"] extends 7
	? never
	: T extends Leaf
		? []
		: T extends readonly (infer Item)[]
			? [number, ...Paths<Item, [...Depth, 0]>]
			: { [K in keyof T & string]: [K, ...Paths<T[K], [...Depth, 0]>] }[keyof T & string];
type Value<T, Path extends Steps> = Path extends readonly [infer K, ...infer Rest] ? (K extends keyof T ? Value<T[K], Rest> : never) : T;

export function change<T, const Path extends Paths<T>>(settings: T, path: Path, value: Value<T, Path>): T {
	return changeFromRequest(settings, path, value);
}

export function changeFromRequest<T>(settings: T, path: unknown, value: unknown): T {
	if (!Array.isArray(path)) throw new TypeError("a path is a list");
	const parents: { inside: object; key: string | number }[] = [];
	let here: unknown = settings;
	for (const key of path) {
		const fits = typeof key === (Array.isArray(here) ? "number" : "string");
		if (typeof here !== "object" || here === null || !fits || !Object.hasOwn(here, key)) throw new RangeError(`no ${path.join(".")}`);
		parents.push({ inside: here, key });
		here = Reflect.get(here, key);
	}
	if (typeof here === "object" || typeof here !== typeof value) throw new TypeError(`${path.join(".")} is a ${typeof here}`);
	let result = value;
	for (const { inside, key } of parents.reverse()) {
		const copy = Array.isArray(inside) ? [...inside] : { ...inside };
		Reflect.set(copy, key, result);
		result = copy;
	}
	return result as T;
}
