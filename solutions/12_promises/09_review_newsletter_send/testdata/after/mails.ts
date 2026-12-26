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
	tour(id: string): Promise<{ title: string; time: string; groupId: string }>;
	group(id: string): Promise<{ memberIds: number[] }>;
	addresses(memberIds: number[]): Promise<string[]>;
}

export interface Deps {
	store: Store;
	mailer: Mailer;
	log: Log;
}

/** Sends the latest issue to everyone who reads about its topic. */
export async function sendNewsletter({ store, mailer, log }: Deps): Promise<Report> {
	const issue = await store.latestIssue();
	const [text, addresses] = await Promise.all([store.render(issue.title), store.subscribers(issue.topic)]);
	const report: Report = { sent: 0, refused: [] };
	try {
		await Promise.all(
			addresses.map(async (address) => {
				await mailer.send(address, text);
				report.sent++;
			}),
		);
	} catch (err) {
		if (!(err instanceof RefusedError)) throw err;
		report.refused.push(err.address);
	}
	log.save(`${issue.title}: ${report.sent} sent, ${report.refused.length} refused`);
	return report;
}

/** Runs on the evening before a tour. */
export async function remindGuests({ store, mailer, log }: Deps, tourId: string): Promise<void> {
	const tour = await store.tour(tourId);
	const group = await store.group(tour.groupId);
	const addresses = await store.addresses(group.memberIds);
	const text = `Your tour "${tour.title}" starts tomorrow at ${tour.time}. We look forward to seeing you.`;
	addresses.forEach(async (address) => {
		await mailer.send(address, text);
	});
	await log.save(`${tour.title}: ${addresses.length} guests reminded`);
}
