// JSON.parse returns any, which switches type checking off for everything it
// touches. Data from outside (a request body, a file, an API) is not
// trustworthy, so its shape has to be checked before use. This is "parse,
// don't validate": check once at the boundary and return a typed value, and
// the rest of the program never checks again.
//
//	const port = JSON.parse('"8080"'); // any: port.toFixed(0) compiles, then throws
//
// `typeof` says "object" for a list too; `Array.isArray(x)` tells them apart.
// Chapters 21 and 22 do the same with arktype and zod, which is what you
// would use in an app.
//
// Done when: `parseEvent` returns an `Event` for a body with a string id and
// a whole-number amountCents, and undefined for any other shape.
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
