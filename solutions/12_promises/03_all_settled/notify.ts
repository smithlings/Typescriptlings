// Promise.all gives up on the first rejection and throws away every other
// result. When each part is useful on its own (send to email, SMS and push)
// one channel being down must not turn the whole broadcast into a failure,
// or hide which channels did deliver.
//
//	type Outcome<T> = { status: "fulfilled"; value: T } | { status: "rejected"; reason: unknown };
//
// Then decide, per part, what a failure means. Here it means "report it".
//
// Done when: `broadcast` sends on every channel even when one fails, without
// waiting for one before it starts the next, and reports which channel names
// were sent and which failed, both in the order of the channels.
export type Channel = (message: string) => Promise<void>;

export async function broadcast(
	channels: Readonly<Record<string, Channel>>,
	message: string,
): Promise<{ sent: string[]; failed: string[] }> {
	const names = Object.keys(channels);
	const results = await Promise.allSettled(names.map((name) => channels[name]!(message)));
	const report = { sent: [] as string[], failed: [] as string[] };
	for (const [i, result] of results.entries()) {
		(result.status === "fulfilled" ? report.sent : report.failed).push(names[i]!);
	}
	return report;
}
