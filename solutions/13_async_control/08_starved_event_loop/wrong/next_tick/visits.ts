// Wrong: waits for process.nextTick, which also runs before the event loop goes on
// Caught by: the gates get a turn after 1000 entries at the latest
export interface Entry {
	gate: string;
	/** Minutes since midnight. */
	minute: number;
}

export async function visitsPerHour(entries: readonly Entry[], signal: AbortSignal): Promise<number[]> {
	const visits = new Array<number>(24).fill(0);
	const total = entries.length; // more come in during the awaits
	for (const [i, entry] of entries.entries()) {
		if (i === total) break;
		if (i % 1000 === 0) {
			await new Promise<void>((resolve) => process.nextTick(resolve));
			signal.throwIfAborted();
		}
		const hour = Math.floor(entry.minute / 60);
		visits[hour] = (visits[hour] ?? 0) + 1;
	}
	return visits;
}
