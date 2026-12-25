import type { Store } from "./db.ts";
import { type Invoice, invoiceFor } from "./invoices.ts";

export interface Deps {
	store: Store;
	/** Hands one invoice to the mail server. The contract allows one at a time. */
	send: (invoice: Invoice) => Promise<void>;
	log: (line: string) => void;
}

/** Sends the invoices for a month and saves them. The office starts it on the first of the next month. */
export async function monthlyRun({ store, send, log }: Deps, month: string): Promise<void> {
	for (const child of store.children(month)) {
		const invoice = invoiceFor(child, month);
		await send(invoice);
		store.save(invoice);
	}
	log(`${month}: done`);
}
