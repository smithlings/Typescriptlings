// Sound: one regular expression finds a place with its slash, so leaving it out is an empty replacement
type Value = string | number;

/** The names in a route, such as "team" | "lang?". */
type Names<Route extends string> = Route extends `${infer Part}/${infer Rest}`
	? Names<Part> | Names<Rest>
	: Route extends `:${infer Name}`
		? Name
		: never;

type Values<Route extends string> = Flat<
	{
		[Name in Names<Route> as Name extends `${string}?` ? never : Name]: Value;
	} & {
		[Name in Names<Route> as Name extends `${infer Short}?` ? Short : never]?: Value;
	}
>;

/** One object type instead of two: `{} & { lang?: string }` would take any text or number. */
type Flat<T> = { [Name in keyof T]: T[Name] };

/** An object needs a field for each text that is written out, but none for `string` or `/teams/${string}`. */
type IsOpen<Route extends string> = Route extends unknown ? (Record<never, 1> extends Record<Route, 1> ? true : false) : never;

type Rest<Route extends string> =
	true extends IsOpen<Route>
		? [never]
		: [Names<Route>] extends [never]
			? []
			: Partial<Values<Route>> extends Values<Route>
				? [values?: Values<Route>]
				: [values: Values<Route>];

export function link<Route extends string>(route: Route, ...rest: Rest<Route>): string {
	const values = (rest[0] ?? {}) as Record<string, Value | undefined>;
	const path = route.replace(/\/:([^/?]+)\??/g, (part, name) => {
		const value = values[name];
		if (value === undefined && part.endsWith("?")) return "";
		const text = String(value ?? "");
		if (["", ".", ".."].includes(text)) throw new Error(`${part} cannot be "${text}"`);
		return `/${encodeURIComponent(text)}`;
	});
	return path || "/";
}
