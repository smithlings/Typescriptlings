// JavaScript runs one piece of code at a time. While a loop computes, no request
// is read, no timer fires and no signal aborts. Making the function async does
// not change that: async says how the result arrives, and the work is still
// done here.
//
// At an `await` other code can run. Which code that is depends on what the
// await waits for:
//
//	const text = await readFile(path, "utf8"); // the disk works, we are free
//
// This report runs over a few million entries, in the process that also answers
// the ticket scanners of a museum. While it runs, all the gates are stuck.
//
// Done when: `visitsPerHour` counts each `Entry` in one of the 24 hours, and:
//  - Timers and other requests get a turn after 1000 entries at the latest.
//  - When `signal` aborts, it stops and rejects with the signal's reason.
//  - It counts the entries that were there when it was called. While it works,
//    the gates add new ones at the end of the same list.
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
			await setImmediate(); // the end of a turn of the event loop
			signal.throwIfAborted();
		}
		const hour = Math.floor(entry.minute / 60);
		visits[hour] = (visits[hour] ?? 0) + 1;
	}
	return visits;
}
