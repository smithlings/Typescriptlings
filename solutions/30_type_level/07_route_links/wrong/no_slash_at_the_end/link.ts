// Wrong: the slash at the end of a route is gone
// Caught by: the rest of the route stays as it is
type Value = string | number;

/** The names in a route, such as "team" | "game". */
type Names<Route extends string> = Route extends `${infer Part}/${infer Rest}`
	? Names<Part> | Names<Rest>
	: Route extends `:${infer Name}`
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
	return parts.filter((part, i) => i === 0 || part !== "").join("/");
}
