// Wrong: looks at the signal before each pause, and misses an abort during the last one
// Caught by: an abort during the last pause counts as well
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
		if (i % 1000 === 0) {
			signal.throwIfAborted();
			await setImmediate(); // the end of a turn of the event loop
		}
		const hour = Math.floor(entry.minute / 60);
		visits[hour] = (visits[hour] ?? 0) + 1;
	}
	return visits;
}
