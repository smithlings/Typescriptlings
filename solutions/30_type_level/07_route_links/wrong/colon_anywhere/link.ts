// Wrong: takes a colon in the middle of a part for a name
// Caught by: a colon in the middle of a part is no place for a value
type Value = string | number;

type Names<Route extends string> = Route extends `${string}:${infer Name}/${infer Rest}`
	? Name | Names<`/${Rest}`>
	: Route extends `${string}:${infer Name}`
		? Name
		: never;

export function link<Route extends string>(route: Route, values: Record<Names<Route>, Value>): string {
	const given: Record<string, Value> = values;
	const parts = route.split("/").map((part) => {
		if (!part.startsWith(":")) return part;
		const text = String(given[part.slice(1)] ?? "");
		if (["", ".", ".."].includes(text)) throw new Error(`"${text}" cannot stand for ${part} in ${route}`);
		return encodeURIComponent(text);
	});
	return parts.join("/");
}
