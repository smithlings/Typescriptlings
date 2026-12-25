// The mails of a museum. A script calls one of these functions and ends the process as
// soon as the promise it got has resolved.

export class RefusedError extends Error {
	override name = "RefusedError";
	readonly address: string;

	constructor(address: string) {
		super(`the mail service refused ${address}`);
		this.address = address;
	}
}

export interface Mailer {
	/** Resolves when the mail service has the mail. Rejects with a RefusedError for an address that does not exist. */
	send(address: string, text: string): Promise<void>;
}

/** The page "What we sent" shows these lines. */
export interface Log {
	save(line: string): Promise<void>;
}

export interface Report {
	sent: number;
	/** The office phones these people and asks for the right address. */
	refused: string[];
}

export interface Store {
	latestIssue(): Promise<{ title: string; topic: string }>;
	render(title: string): Promise<string>;
	subscribers(topic: string): Promise<string[]>;
}

export interface Deps {
	store: Store;
	mailer: Mailer;
	log: Log;
}

/** Sends the latest issue to everyone who reads about its topic. */
export async function sendNewsletter({ store, mailer, log }: Deps): Promise<Report> {
	const issue = await store.latestIssue();
	const text = await store.render(issue.title);
	const addresses = await store.subscribers(issue.topic);
	const report: Report = { sent: 0, refused: [] };
	for (const address of addresses) {
		try {
			await mailer.send(address, text);
			report.sent++;
		} catch (err) {
			if (!(err instanceof RefusedError)) throw err;
			report.refused.push(err.address);
		}
	}
	await log.save(`${issue.title}: ${report.sent} sent, ${report.refused.length} refused`);
	return report;
}
