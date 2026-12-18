const DAY_MS = 24 * 60 * 60 * 1000;

export interface Invoice {
	id: string;
	customer: string;
	amountCents: number;
	dueAt: number;
	paid: boolean;
}

export function overdueLines(invoices: readonly Invoice[], now: number): string[] {
	const overdue = invoices.filter((invoice) => !invoice.paid && invoice.dueAt < now).toSorted((a, b) => b.amountCents - a.amountCents);
	const lines = overdue.map((invoice) => {
		const daysLate = Math.floor((now - invoice.dueAt) / DAY_MS);
		return `${invoice.id} ${invoice.customer} ${(invoice.amountCents / 100).toFixed(2)} (${daysLate} days late)`;
	});
	const totalCents = overdue.reduce((sum, invoice) => sum + invoice.amountCents, 0);
	return [...lines, `total ${(totalCents / 100).toFixed(2)} over ${overdue.length} invoices`];
}
