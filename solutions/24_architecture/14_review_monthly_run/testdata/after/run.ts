import { nextNumber, type Store } from "./db.ts";
import { type Invoice, invoiceFor } from "./invoices.ts";

export interface Deps {
	store: Store;
	/** Hands one invoice to the mail server. The contract allows one at a time. */
	send: (invoice: Invoice) => Promise<void>;
	log: (line: string) => void;
	pause: (ms: number) => Promise<void>;
}

async function sendAll({ store, send, log }: Deps, month: string): Promise<void> {
	const invoices = store.children(month).map((child) => invoiceFor(child, month, nextNumber()));
	const total = invoices.reduce((sum, invoice) => sum + invoice.cents, 0);
	log(`${month}: ${invoices.length} invoices, ${total} cents`);
	for (const invoice of invoices) {
		await send(invoice);
		store.save(invoice);
	}
	log(`${month}: done`);
}

/** Sends the invoices for a month and saves them. The office starts it on the first of the next month. */
export async function monthlyRun(deps: Deps, month: string): Promise<void> {
	for (let attempt = 1; ; attempt++) {
		try {
			return await sendAll(deps, month);
		} catch (error) {
			deps.log(`attempt ${attempt}: ${error}`);
			if (attempt === 3) throw error;
			await deps.pause(60_000);
		}
	}
}
