const DAY_MS = 24 * 60 * 60 * 1000;

export interface Invoice {
	id: string;
	customer: string;
	amountCents: number;
	dueAt: number;
	paid: boolean;
}

/** Decides whether an invoice is overdue, and by how many whole days. */
export interface OverduePolicy {
	daysLate(invoice: Invoice, now: number): number | undefined;
}

/** Turns overdue invoices into the lines of the report. */
export interface LineFormat {
	line(invoice: Invoice, daysLate: number): string;
	total(count: number, totalCents: number): string;
}

export const standardPolicy: OverduePolicy = {
	daysLate(invoice, now) {
		if (invoice.paid || now <= invoice.dueAt) return undefined;
		return Math.floor((now - invoice.dueAt) / DAY_MS);
	},
};

export const plainFormat: LineFormat = {
	line(invoice, daysLate) {
		return `${invoice.id} ${invoice.customer} ${(invoice.amountCents / 100).toFixed(2)} (${daysLate} days late)`;
	},
	total(count, totalCents) {
		return `total ${(totalCents / 100).toFixed(2)} over ${count} invoices`;
	},
};

export function overdueLines(
	invoices: readonly Invoice[],
	now: number,
	policy: OverduePolicy = standardPolicy,
	format: LineFormat = plainFormat,
): string[] {
	const lines: string[] = [];
	let count = 0;
	let totalCents = 0;
	for (const invoice of invoices.toSorted((a, b) => b.amountCents - a.amountCents)) {
		const daysLate = policy.daysLate(invoice, now);
		if (daysLate === undefined) continue;
		lines.push(format.line(invoice, daysLate));
		count++;
		totalCents += invoice.amountCents;
	}
	return [...lines, format.total(count, totalCents)];
}
