// From Java and C come named constants for a fixed set of values:
// STATUS_PAID = "paid", with the field typed as plain string. The names
// help the writer, but the type still accepts every string, so a value
// spelled one way here and another way there compiles and never matches.
// TypeScript code lists the allowed strings in the type itself, and the
// checker then rejects any other spelling, in comparisons too.
//
//	type Direction = "north" | "south" | "east" | "west";
//
// Done when: `isClosed` and `label` handle every `Invoice` status, and a
// misspelled status in status.ts is a type error.
export type InvoiceStatus = "draft" | "open" | "paid" | "void";

export interface Invoice {
	readonly id: string;
	readonly status: InvoiceStatus;
}

export function isClosed(invoice: Invoice): boolean {
	return invoice.status === "paid" || invoice.status === "void";
}

export function label(invoice: Invoice): string {
	return `${invoice.id} (${invoice.status})`;
}
