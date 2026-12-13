// An example test checks the inputs you thought of. A property test states
// a rule that holds for every input, and fast-check generates hundreds of
// inputs looking for one that breaks it. When it finds one, it shrinks it to
// the smallest input that still fails and prints it as the counterexample.
//
//	fc.assert(fc.property(fc.integer(), (n) => parse(format(n)) === n));
//
// Round trips are the classic property: whatever format writes, parse must
// read back unchanged. Use them for every parser and serialiser you write.
//
// The test file holds a property that fails. Run it and read the
// counterexample: it is the input your code gets wrong.
//
// TODO:
//  1. Fix formatCents so every amount survives the round trip. Think about
//     amounts under 10 cents and negative amounts (refunds).
export function formatCents(cents: number): string {
	const sign = cents < 0 ? "-" : "";
	const abs = Math.abs(cents);
	return `${sign}$${Math.trunc(abs / 100)}.${String(abs % 100).padStart(2, "0")}`;
}

export function parseCents(text: string): number {
	const match = /^(-?)\$(\d+)\.(\d{2})$/.exec(text);
	if (match === null) throw new SyntaxError(`not an amount: ${text}`);
	const [, sign, whole, fraction] = match;
	const cents = Number(whole) * 100 + Number(fraction);
	return sign === "-" ? -cents : cents;
}
