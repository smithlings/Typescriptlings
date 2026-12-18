import { type Invoice, isPaid } from "./invoices.mts";

export function report(invoices: Invoice[]): number {
	let unpaid = 0;
	invoices.forEach((invoice) => {
		if (!isPaid(invoice)) unpaid++;
	});
	if (unpaid != 0) {
		console.error(`${unpaid} unpaid`);
	}
	return unpaid;
}

export function first(invoices: Invoice[]): Invoice {
	const found = invoices.find((i) => i.total > 0);
	return found!;
}

export function debugDump(invoices: Invoice[]): void {
	for (const invoice of invoices) console.log(invoice.id, invoice.total);
}
