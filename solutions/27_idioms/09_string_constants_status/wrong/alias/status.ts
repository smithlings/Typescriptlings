// Wrong: gives string another name, so every spelling still compiles
// Caught by: status.test.ts TS2578
export type InvoiceStatus = string;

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
