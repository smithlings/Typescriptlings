// Wrong: only the first name with a question mark may be left out at run time
// Caught by: a value that is left out takes its slash with it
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

/** The route itself, or a text that says in the compiler's message what is wrong with it. */
type Known<Route extends string> = true extends IsOpen<Route> ? "a route that is written out in the call" : Route;

type Rest<Route extends string> =
	true extends IsOpen<Route>
		? unknown[]
		: [Names<Route>] extends [never]
			? []
			: Partial<Values<Route>> extends Values<Route>
				? [values?: Values<Route>]
				: [values: Values<Route>];

export function link<Route extends string>(route: Known<Route>, ...rest: Rest<Route>): string {
	const values = (rest[0] ?? {}) as Record<string, Value | undefined>;
	const parts = route.split("/").flatMap((part) => {
		if (!part.startsWith(":")) return [part];
		const value = values[part.replace(/^:|\?$/g, "")];
		if (value === undefined && part.endsWith("?")) return part === route.split("/").find((p) => p.endsWith("?")) ? [] : [""];
		const text = String(value ?? "");
		if (["", ".", ".."].includes(text)) throw new Error(`"${text}" cannot stand for ${part} in ${route}`);
		return [encodeURIComponent(text)];
	});
	return parts.join("/") || "/";
}
