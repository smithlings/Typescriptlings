// Sound: the type first makes a union of all parts and then keeps the names
type Value = string | number;

type Split<Route extends string> = Route extends `${infer Part}/${infer Rest}` ? Part | Split<Rest> : Route;
type NameOf<Part> = Part extends `:${infer Name}` ? Name : never;

export function link<Route extends string>(route: Route, values: { [Name in NameOf<Split<Route>>]: Value }): string {
	const given: Record<string, Value> = values;
	let path = "";
	for (const part of route.split("/").slice(1)) {
		const text = part.startsWith(":") ? String(given[part.slice(1)] ?? "") : part;
		if (part.startsWith(":") && ["", ".", ".."].includes(text)) throw new Error(`"${text}" cannot stand for ${part} in ${route}`);
		path += `/${part.startsWith(":") ? encodeURIComponent(text) : text}`;
	}
	return path;
}
