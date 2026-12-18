// I AM NOT DONE

// A function that takes more than one kind of argument has two ways to say
// so. A union parameter is one signature: callers may pass any member,
// including a value whose type is the union itself. Overloads are a list of
// signatures; a call must match one of them, and a `string | number` value
// matches neither `(x: string)` nor `(x: number)`.
//
// Overloads earn their keep when the return type depends on the argument:
// they let each call site get the precise type back instead of a union it
// must narrow again.
//
//	function first(xs: string): string;
//	function first(xs: readonly string[]): string[];
//
// Done when: `formatAmount` takes an amount from either source in one call,
// and `findInvoices` returns one `Invoice` (or undefined) for one id and a
// list for a list of ids, each without a check at the call site.
export interface Invoice {
	readonly id: string;
	readonly cents: number;
}

const store = new Map<string, Invoice>([
	["in_1", { id: "in_1", cents: 2500 }],
	["in_2", { id: "in_2", cents: 9900 }],
]);

/** Cents as a number, or a decimal string as typed into a form. */
export function formatAmount(cents: number, currency: string): string;
export function formatAmount(amount: string, currency: string): string;
export function formatAmount(amount: number | string, currency: string): string {
	const cents = typeof amount === "number" ? amount : Math.round(Number(amount) * 100);
	return `${(cents / 100).toFixed(2)} ${currency}`;
}

export function findInvoices(idOrIds: string | readonly string[]): Invoice | undefined | Invoice[] {
	if (typeof idOrIds === "string") return store.get(idOrIds);
	return idOrIds.flatMap((id) => store.get(id) ?? []);
}
