// Everything from a form, a URL or an environment variable arrives as a
// string. Turning it into a number is a decision about what to reject: a
// quantity field holding "12px" or "" is a mistake to report, not a number to
// guess at.
//
//	const raw = url.searchParams.get("qty"); // string | null, never a number
//
// Parse strictly at the edge, where the text comes in, so the rest of the code
// can trust that it holds a real number.
//
// TODO:
//  1. Work out which inputs the current parsing lets through.
//  2. Reject everything that is not a whole number of 1 or more.
//
// Done when: `parseQuantity` returns the number for "3" or " 12 ", and
// undefined for "3abc", "12px", "", "0", "-2" and "1.5".
export function parseQuantity(input: string): number | undefined {
	const text = input.trim();
	if (text === "") return undefined;
	const n = Number(text);
	return Number.isInteger(n) && n >= 1 ? n : undefined;
}
