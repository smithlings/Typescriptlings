// I AM NOT DONE

// Promise.all gives up on the first rejection and throws away every other
// result. When each part is useful on its own (send to email, SMS and push;
// one being down should not cancel the others) use Promise.allSettled. It
// always resolves, with one entry per promise:
//
//	{ status: "fulfilled", value } | { status: "rejected", reason }
//
// Then decide, per entry, what a failure means. Here it means "report it".
//
// TODO:
//  1. Send on every channel even if one fails, and report each outcome.
export type Channel = (message: string) => Promise<void>;

export async function broadcast(
	channels: Readonly<Record<string, Channel>>,
	message: string,
): Promise<{ sent: string[]; failed: string[] }> {
	const names = Object.keys(channels);
	await Promise.all(names.map((name) => channels[name]!(message)));
	return { sent: names, failed: [] };
}
