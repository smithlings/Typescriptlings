// Wrong: sends on one channel at a time, so a slow one holds up the rest
// Caught by: a slow channel does not hold up the others
export type Channel = (message: string) => Promise<void>;

export async function broadcast(
	channels: Readonly<Record<string, Channel>>,
	message: string,
): Promise<{ sent: string[]; failed: string[] }> {
	const names = Object.keys(channels);
	const report = { sent: [] as string[], failed: [] as string[] };
	for (const name of names) {
		try {
			await channels[name]!(message);
			report.sent.push(name);
		} catch {
			report.failed.push(name);
		}
	}
	return report;
}
