// Wrong: two hours are right in Berlin in summer, and in January it is one
// Caught by: a night in January matches the tanks too
import type { Sale } from "./pumps.ts";

/** The litres that each station sold on each day. */
export function soldByDay(sales: readonly Sale[]): Map<string, Map<string, number>> {
	const stations = new Map<string, Map<string, number>>();
	for (const { at, station, litres } of sales) {
		const day = new Date(at.getTime() + 2 * 60 * 60 * 1000).toISOString().slice(0, 10);
		const days = stations.getOrInsertComputed(station, () => new Map<string, number>());
		days.set(day, (days.get(day) ?? 0) + litres);
	}
	return stations;
}
