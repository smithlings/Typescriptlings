// JSON.parse returns any, which switches type checking off for everything it
// touches. Data from outside (a request body, a file, an API) is not
// trustworthy, so treat it as unknown and check its shape before use. This
// is "parse, don't validate": check once at the boundary and return a typed
// value, and the rest of the program never checks again.
//
//	const data: unknown = JSON.parse(text);
//	if (typeof data === "object" && data !== null && "id" in data && typeof data.id === "string") { ... }
//
// Chapters 21 and 22 do the same with arktype and zod, which is what you
// would use in an app.
//
// TODO:
//  1. Type the parsed value as unknown and narrow it before building Event.
//     Return undefined for anything that does not fit.
export interface Event {
	id: string;
	amountCents: number;
}

export function parseEvent(body: string): Event | undefined {
	const data: unknown = JSON.parse(body);
	if (
		typeof data === "object" &&
		data !== null &&
		"id" in data &&
		typeof data.id === "string" &&
		"amountCents" in data &&
		Number.isInteger(data.amountCents)
	) {
		return { id: data.id, amountCents: data.amountCents as number };
	}
	return undefined;
}
