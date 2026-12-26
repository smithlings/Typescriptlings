// An example test checks the inputs you thought of. A property test states
// a rule that holds for every input, and fast-check generates hundreds of
// inputs looking for one that breaks it. When it finds one, it shrinks it to
// the smallest input that still fails and prints it as the counterexample.
//
//	await fc.assert(fc.property(fc.string(), (s) => decode(encode(s)) === s));
//
// Round trips are the classic property: whatever format writes, parse must
// read back unchanged. Use them for every parser and serialiser you write.
// The test file holds such a property; its counterexample is an input this
// code gets wrong.
//
// Done when: `formatCents` writes every whole number of cents, refunds
// included, as text that `parseCents` reads back to the same number, and
// 123456 is "$1234.56".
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
