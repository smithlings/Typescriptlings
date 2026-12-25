// Wrong: the pattern stops at a hyphen in a name
// Caught by: the values are put into the route
type Value = string | number;

/** The names in a route, such as "team" | "game". */
type Names<Route extends string> = Route extends `${infer Part}/${infer Rest}`
	? Names<Part> | Names<Rest>
	: Route extends `:${infer Name}`
		? Name
		: never;

export function link<Route extends string>(route: Route, values: Record<Names<Route>, Value>): string {
	const given: Record<string, Value> = values;
	const path = route.replace(/\/:(\w+)/g, (part, name) => {
		const text = String(given[name] ?? "");
		if (["", ".", ".."].includes(text)) throw new Error(`${part} cannot be "${text}"`);
		return `/${encodeURIComponent(text)}`;
	});
	return path;
}
