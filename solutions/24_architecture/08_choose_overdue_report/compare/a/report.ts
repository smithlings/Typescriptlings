const DAY_MS = 24 * 60 * 60 * 1000;

export interface Invoice {
	id: string;
	customer: string;
	amountCents: number;
	dueAt: number;
	paid: boolean;
}

export function overdueLines(invoices: readonly Invoice[], now: number): string[] {
	return invoices
		.filter((invoice) => !invoice.paid && invoice.dueAt < now)
		.toSorted((a, b) => a.dueAt - b.dueAt)
		.map((invoice) => {
			const daysLate = Math.floor((now - invoice.dueAt) / DAY_MS);
			return `${invoice.id} ${invoice.customer} ${(invoice.amountCents / 100).toFixed(2)} (${daysLate} days late)`;
		});
}
