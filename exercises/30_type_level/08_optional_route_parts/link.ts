// I AM NOT DONE

// `link` from the last exercise works. Now the site speaks two languages, and a German page has
// /de in front. So a part such as `:lang?` may be left out, together with its slash. And the menu
// links to routes without names. The arguments of a function are a list, and a type can say how
// long it is. Another one can choose the list:
//
//	function log(...rest: []): void              // log()
//	function log(...rest: [text: string]): void  // log("late")
//	type Rest<U> = [U] extends [never] ? "U is empty" : "U is not"; // without [ ] an empty U gives never
//
// Many routers do all this already. Write it yourself only if yours does not.
//
// Done when: `link` does what it did, and
//  - a name with a question mark may be left out or be undefined, but not null. If nothing is
//    left of the route, the link is "/".
//  - a route without names takes no values.
//  - your code has no `any` and no `!`, and at most one `as`, inside `link`.
//
// A second stage opens when this works. It is about routes that the compiler cannot read.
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
	return parts.join("/");
}
