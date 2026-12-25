// This exercise grows in stages, like a feature after it ships. The runner shows
// the next stage's tests once this one passes. After each stage it prints how many
// lines and files you changed, next to the reference.
//
// "Take the settings of a shop and one change, such as "shop.hours[0].open is now 9", and refuse a
// change to a place that does not exist." The app of the shop sends the changes as JSON:
//
//	changeFromRequest(settings, request.path, request.value)
//	// the path is ["shop", "hours", 0, "open"] and the value 9, if the app does its job
//
// Settings are objects and lists inside each other, at most six steps deep. In them are texts, numbers
// and true or false, and nothing else, so no null and no Date. No field is optional, and the items
// of a list are all of one kind. In a path, a field is a text and a place in a list is a number.
//
// Done when: `changeFromRequest` passes the tests of every stage, and:
//  - `changeFromRequest` returns the changed settings. A change replaces one text, number or true/false.
//  - it throws an Error if the place does not exist in these settings, or if there is no value of the
//    same kind (text, number, true/false) there. Which words a field allows is not its job.
//  - the settings from before stay as they are. The page redraws every part that is a new object, so
//    each part without a change in it is the same object as before.
//  - your code has no `any`, no `!` and at most one `as`, inside `changeFromRequest`.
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

export function changeFromRequest<T>(settings: T, path: unknown, value: unknown): T {
	if (!Array.isArray(path)) throw new Error("the path is no list");
	return put(settings, path, value) as T;
}

/**
 * With a value of type `any` a wrong path compiles too. If the path is a variable of type
 * `(string | number)[]`, that is the price of the readable message: `never` would refuse it.
 * `changeFromRequest` still refuses the wrong path when the program runs.
 */
export function change<T, const Path extends readonly (string | number)[]>(settings: T, path: Path, value: At<T, Path>): T {
	return changeFromRequest(settings, path, value);
}
