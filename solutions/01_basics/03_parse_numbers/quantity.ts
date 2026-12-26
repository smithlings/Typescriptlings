// Everything from a form or a URL arrives as text. Turning it into a number is
// a decision about what to reject: a quantity field holding "12px" or "" is a
// mistake to report, not a number to guess at. Parse strictly where the text
// comes in, and the rest of the code can trust the number.
//
//	Number("2.50") // 2.5
//	Number("2 kg") // NaN, "not a number"
//	Number("0x10") // 16, because 0x begins a number in another notation
//	Number("1e2")  // 100, a 1 with two zeros
//
// `undefined` is the value for "nothing here", and the type
// `number | undefined` means a number or nothing.
//
// TODO:
//  1. Work out which inputs the current parsing lets through.
//  2. Reject everything that is not a whole number of 1 or more.
//
// Done when: `parseQuantity` returns the number for "3" or " 12 ", and
// undefined for "3abc", "12px", "", "0", "-2" and "1.5". Only plain digits count
// as a quantity, so "0x10" and "1e2" give undefined too.
export function parseQuantity(input: string): number | undefined {
	const text = input.trim();
	const n = Number(text);
	// "0x10" is 16 for Number, and 16 is written "16".
	return Number.isInteger(n) && n >= 1 && String(n) === text ? n : undefined;
}
