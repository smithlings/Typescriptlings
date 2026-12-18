export interface Invoice {
	id: string;
	total: number;
	paidAt?: Date | null;
	headers: Record<string, string>;
}

export function isPaid(invoice: Invoice): boolean {
	return invoice.paidAt != null;
}

export function sameTotal(a: Invoice, b: Invoice | string): boolean {
	return typeof b === "string" ? a.total == Number(b) : a.total === b.total;
}

export function contentType(invoice: Invoice): string {
	return invoice.headers["content-type"] ?? "application/json";
}

export function parseInvoice(text: string): Invoice {
	const raw: any = JSON.parse(text);
	console.log("parsed", raw.id);
	return { id: String(raw.id), total: Number(raw.total), headers: {} };
}
