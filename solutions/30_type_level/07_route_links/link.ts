// The site of a football league has links all over, and people wrote them by hand:
// `/teams/${team.id}/games/${gmae}`. Two of them led to /teams/undefined. `link` builds them:
//
//	link("/teams/:team/games/:game", { team: 7, game: "cup final" }); // "/teams/7/games/cup%20final"
//
// A part that starts with a colon is a place for a value, and the rest of the part is its name.
// Every route here starts with a slash and has at least one such part. A type can take a text apart:
//
//	type First<T> = T extends `${infer Word} ${string}` ? Word : T; // First<"a b c"> is "a"
//
// Done when: `link` works for any route that is written out in the call:
//  - It asks for exactly the values that the route names. A missing, wrong or extra name does not
//    compile. If some values are there and one is missing, the message names it.
//  - A value is a number or any text and nothing else, and the link leads to that route and back to that value.
//    "", "." and ".." cannot be part of an address, so they throw an Error.
//  - The rest of the route stays as it is, also a slash at its end.
//  - your code has no `any` and no `!`, and at most one `as`, inside `link`.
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
