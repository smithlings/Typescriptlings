// I AM NOT DONE

// A property test states a rule that holds for every input, and a library
// such as fast-check makes up hundreds of inputs to find one that breaks
// it. When it finds one, it shrinks it: it keeps trying smaller versions
// of the input until none of them fail, so the report is the smallest
// case it found, not a page of noise. Read the shrunk case before you
// read the code: it usually names the bug.
//
//	await fc.assert(fc.property(fc.integer(), (n) => Math.abs(n) >= 0));
//
// Done when: `found` in found.ts holds at least one query the shipped
// code (frozen in original.ts) cannot round-trip, and `encodeQuery` and
// `decodeQuery` round-trip every one of them and anything fast-check makes.
/** Turns filters like { status: "paid" } into "status=paid". */
export function encodeQuery(params: Record<string, string>): string {
	return Object.entries(params)
		.map(([key, value]) => `${key}=${value.replaceAll(" ", "+")}`)
		.join("&");
}

/** The reverse of encodeQuery. */
export function decodeQuery(query: string): Record<string, string> {
	const params: Record<string, string> = {};
	if (query === "") return params;
	for (const pair of query.split("&")) {
		const [key = "", value = ""] = pair.split("=");
		params[key] = value.replaceAll("+", " ");
	}
	return params;
}
