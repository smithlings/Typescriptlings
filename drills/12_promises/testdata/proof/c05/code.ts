interface Invoice {
	id: string;
}

async function writeAll(invoices: readonly Invoice[], render: (invoice: Invoice) => Promise<void>): Promise<void> {
	for (const invoice of invoices) {
		await render(invoice);
	}
}

export { writeAll };
