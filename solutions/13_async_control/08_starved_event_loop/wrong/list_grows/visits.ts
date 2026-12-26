// Wrong: lets others run, and then also counts what they add
// Caught by: entries that come in during the report are left for the next one
import { setImmediate } from "node:timers/promises";

export interface Entry {
	gate: string;
	/** Minutes since midnight. */
	minute: number;
}

export async function visitsPerHour(entries: readonly Entry[], signal: AbortSignal): Promise<number[]> {
	const visits = new Array<number>(24).fill(0);
	for (const [i, entry] of entries.entries()) {
		if (i % 1000 === 0) {
			await setImmediate(); // the end of a turn of the event loop
			signal.throwIfAborted();
		}
		const hour = Math.floor(entry.minute / 60);
		visits[hour] = (visits[hour] ?? 0) + 1;
	}
	return visits;
}
