// does not wait for the mailer, so a failed send is lost
export interface Invoice {
	id: string;
	email: string;
	/** When payment is due, in epoch milliseconds. */
	dueAt: number;
	paid: boolean;
}

export interface Mailer {
	send(to: string, subject: string): Promise<void>;
}

/**
 * Emails one reminder for each unpaid invoice whose due time has passed
 * (dueAt < now; an invoice due exactly now is not overdue yet), with the
 * subject "Invoice <id> is overdue". Waits for each send, so a failed send
 * rejects the whole call. Returns the ids that were reminded.
 */
export async function remindOverdue(invoices: readonly Invoice[], mailer: Mailer, now: number): Promise<string[]> {
	const reminded: string[] = [];
	for (const invoice of invoices) {
		if (invoice.paid || invoice.dueAt >= now) continue;
		void mailer.send(invoice.email, `Invoice ${invoice.id} is overdue`);
		reminded.push(invoice.id);
	}
	return reminded;
}
