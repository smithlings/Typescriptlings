// Everything from a form, a URL or an environment variable arrives as a
// string. Turning it into a number is a decision about what to reject:
//
//	parseInt("12px")  // 12: stops at the first bad character, silently
//	Number("12px")    // NaN: the whole string must be a number
//	Number("")        // 0: an empty field is not zero items
//
// Parse strictly at the edge, where the text comes in, and the rest of the
// code can trust it holds a number.
//
// TODO:
//  1. Make parseQuantity return undefined for anything that is not a whole
//     number of 1 or more. Use Number and Number.isInteger, not parseInt.
export function parseQuantity(input: string): number | undefined {
	const text = input.trim();
	if (text === "") return undefined;
	const n = Number(text);
	return Number.isInteger(n) && n >= 1 ? n : undefined;
}
