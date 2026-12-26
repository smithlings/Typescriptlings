// I AM NOT DONE

// A bulk mailer for release notes. A Mailer sends one message through its
// transport and counts what it sent. sendAll() sends to every recipient at
// once, and because one bad address must not stop the rest, it reports who
// was sent to and why each failure failed.
//
// Something learned in an earlier chapter is wrong in this code, and every
// recipient fails.
//
// Done when: `sendAll` sends through the `Mailer` and its `Transport` to
// every recipient at once, and reports the recipients that were sent to and,
// for each failure, the recipient and the error's message; the mailer's
// sent count matches.
export interface Transport {
	deliver(to: string, subject: string): Promise<void>;
}

export class Mailer {
	readonly #transport: Transport;
	readonly #subject: string;
	sent = 0;

	constructor(transport: Transport, subject: string) {
		this.#transport = transport;
		this.#subject = subject;
	}

	async send(to: string): Promise<void> {
		await this.#transport.deliver(to, this.#subject);
		this.sent++;
	}
}

export interface Report {
	sent: string[];
	failed: { to: string; error: string }[];
}

export async function sendAll(mailer: Mailer, recipients: readonly string[]): Promise<Report> {
	const results = await Promise.allSettled(recipients.map(mailer.send));
	const report: Report = { sent: [], failed: [] };
	for (const [i, result] of results.entries()) {
		const to = recipients[i]!;
		if (result.status === "fulfilled") report.sent.push(to);
		else report.failed.push({ to, error: Error.isError(result.reason) ? result.reason.message : String(result.reason) });
	}
	return report;
}
