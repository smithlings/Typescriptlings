// I AM NOT DONE

// The billing service receives invoices from the payment provider's
// webhook and parses them with arktype. It keeps the latest copy of each in
// a cache, as JSON text, so a restart does not have to ask the provider
// again. The dashboard shows how many days each invoice is overdue,
// whichever place it came from.
//
// Invoices fresh from the webhook work. Invoices read back from the cache
// crash the dashboard. An idea from an earlier chapter is wrong in this code.
//
// Done when: `daysOverdue` gives the same answer for an `Invoice` from
// `parseInvoice` and for that invoice after `toCache` and `fromCache`, and
// `fromCache` throws for cached text whose dueAt is not a date.
import { type } from "arktype";

const DAY_MS = 24 * 60 * 60 * 1000;

const Invoice = type({
	id: "string > 0",
	amountCents: "number.integer >= 0",
	dueAt: "string.date.parse",
});
export type Invoice = typeof Invoice.infer;

export function parseInvoice(body: unknown): Invoice | undefined {
	const out = Invoice(body);
	return out instanceof type.errors ? undefined : out;
}

export function toCache(invoice: Invoice): string {
	return JSON.stringify(invoice);
}

export function fromCache(text: string): Invoice {
	return JSON.parse(text) as Invoice;
}

/** Whole days since the invoice was due, and 0 before that. */
export function daysOverdue(invoice: Invoice, now: number): number {
	return Math.max(0, Math.floor((now - invoice.dueAt.getTime()) / DAY_MS));
}
