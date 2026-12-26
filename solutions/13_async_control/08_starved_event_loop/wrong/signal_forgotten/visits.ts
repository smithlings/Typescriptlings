// Wrong: lets others run and does not look at the signal afterwards
// Caught by: a report that nobody waits for any more stops
import { setImmediate } from "node:timers/promises";

export interface Entry {
	gate: string;
	/** Minutes since midnight. */
	minute: number;
}

export async function visitsPerHour(entries: readonly Entry[], signal: AbortSignal): Promise<number[]> {
	const visits = new Array<number>(24).fill(0);
	signal.throwIfAborted();
	const total = entries.length; // more come in during the awaits
	for (const [i, entry] of entries.entries()) {
		if (i === total) break;
		if (i % 1000 === 0) {
			await setImmediate(); // the end of a turn of the event loop
		}
		const hour = Math.floor(entry.minute / 60);
		visits[hour] = (visits[hour] ?? 0) + 1;
	}
	return visits;
}
