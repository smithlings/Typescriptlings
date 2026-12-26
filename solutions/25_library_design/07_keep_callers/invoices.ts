// Callers compiled against last month's version must still compile against
// this one. Adding a required parameter, renaming an option or removing an
// export breaks every one of them, and they find out when they upgrade, not
// when you make the change. Keep old calls working: new parameters are
// optional with a default, and a renamed option keeps its old name, marked
// @deprecated, until the next major version.
//
//	/** @deprecated Use `pageSize`. Removed in 3.0. */
//	limit?: number;
//
// The test file holds calls written against version 1, which must keep
// compiling, and lines marked @ts-expect-error, calls that must stay errors.
// A type test like that is how a library notices a break before callers do.
//
// Done when: every call in the test compiles, `listInvoices` filters by the
// old `status` option and the new `state` option alike, and the marked lines
// are still type errors.
export type InvoiceState = "draft" | "open" | "paid";

export interface Invoice {
	readonly id: string;
	readonly customerId: string;
	readonly state: InvoiceState;
}

export interface ListOptions {
	/** Only invoices in this state. */
	state?: InvoiceState;
	/** @deprecated Use `state`. Removed in 3.0. */
	status?: InvoiceState;
	/** At most this many invoices. Default 50. */
	limit?: number;
}

const invoices: readonly Invoice[] = [
	{ id: "in_1", customerId: "cus_1", state: "paid" },
	{ id: "in_2", customerId: "cus_1", state: "open" },
	{ id: "in_3", customerId: "cus_2", state: "open" },
	{ id: "in_4", customerId: "cus_1", state: "draft" },
];

export function listInvoices(customerId: string, options: ListOptions = {}): Invoice[] {
	const state = options.state ?? options.status;
	return invoices
		.filter((invoice) => invoice.customerId === customerId && (state === undefined || invoice.state === state))
		.slice(0, options.limit ?? 50);
}
