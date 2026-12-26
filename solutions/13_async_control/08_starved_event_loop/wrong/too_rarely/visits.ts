// Wrong: gives others a turn only after 10000 entries
// Caught by: the gates get a turn after 1000 entries at the latest
import { setImmediate } from "node:timers/promises";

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
		if (i % 10_000 === 0) {
			await setImmediate(); // the end of a turn of the event loop
			signal.throwIfAborted();
		}
		const hour = Math.floor(entry.minute / 60);
		visits[hour] = (visits[hour] ?? 0) + 1;
	}
	return visits;
}
