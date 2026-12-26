interface Job {
	id: string;
	customer: string;
	cents: number;
}

interface Queue {
	next(): Promise<Job>;
	done(job: Job): Promise<void>;
}

async function invoiceNext(
	queue: Queue,
	render: (job: Job) => Uint8Array,
	write: (path: string, data: Uint8Array) => Promise<void>,
): Promise<void> {
	const job = await queue.next();
	await write(`invoices/${job.id}.pdf`, render(job));
	await queue.done(job);
}

export { invoiceNext, type Job };
