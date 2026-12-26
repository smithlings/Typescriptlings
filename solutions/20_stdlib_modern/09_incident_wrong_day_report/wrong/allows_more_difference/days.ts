// Wrong: the mark is gone, and the litres are still on the wrong day
// Caught by: the night of the queue: 30 June and 1 July both match the tanks
import type { Sale } from "./pumps.ts";

/** The litres that each station sold on each day. */
export function soldByDay(sales: readonly Sale[]): Map<string, Map<string, number>> {
	const stations = new Map<string, Map<string, number>>();
	for (const { at, station, litres } of sales) {
		const day = at.toISOString().slice(0, 10);
		const days = stations.getOrInsertComputed(station, () => new Map<string, number>());
		days.set(day, (days.get(day) ?? 0) + litres);
	}
	return stations;
}
