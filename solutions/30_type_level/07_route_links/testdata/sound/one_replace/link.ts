// Sound: one regular expression finds each place, so the slashes are never taken apart
type Value = string | number;

type Names<Route extends string> = Route extends `${infer Part}/${infer Rest}`
	? Names<Part> | Names<Rest>
	: Route extends `:${infer Name}`
		? Name
		: never;

export function link<Route extends string>(route: Route, values: Record<Names<Route>, Value>): string {
	const given: Record<string, Value> = values;
	return route.replace(/\/:([^/]+)/g, (part, name) => {
		const text = String(given[name] ?? "");
		if (["", ".", ".."].includes(text)) throw new Error(`${part} cannot be "${text}"`);
		return `/${encodeURIComponent(text)}`;
	});
}
