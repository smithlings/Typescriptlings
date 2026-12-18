// I AM NOT DONE

// The weekly overdue report tells the collections team whom to call: every
// invoice past its due date and still unpaid, oldest due date first, one
// line each. This is a judging exercise: once it passes, the runner shows
// you two designs of this module and asks which you would rather change.
//
// Last week collections phoned a customer who had paid on time.
//
// Done when: `overdueLines` lists each unpaid `Invoice` whose due date has
// passed, oldest first, as "inv_1 Acme 120.00 (12 days late)", and leaves
// out paid invoices and invoices not yet due.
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

/** Turns one overdue invoice into one line of the report. */
export interface LineFormat {
	line(invoice: Invoice, daysLate: number): string;
}

export const standardPolicy: OverduePolicy = {
	daysLate(invoice, now) {
		if (now <= invoice.dueAt) return undefined;
		return Math.floor((now - invoice.dueAt) / DAY_MS);
	},
};

export const plainFormat: LineFormat = {
	line(invoice, daysLate) {
		return `${invoice.id} ${invoice.customer} ${(invoice.amountCents / 100).toFixed(2)} (${daysLate} days late)`;
	},
};

export function overdueLines(
	invoices: readonly Invoice[],
	now: number,
	policy: OverduePolicy = standardPolicy,
	format: LineFormat = plainFormat,
): string[] {
	const lines: string[] = [];
	for (const invoice of invoices.toSorted((a, b) => a.dueAt - b.dueAt)) {
		const daysLate = policy.daysLate(invoice, now);
		if (daysLate !== undefined) lines.push(format.line(invoice, daysLate));
	}
	return lines;
}
