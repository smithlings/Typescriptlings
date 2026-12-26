// Wrong: takes the offset that the zone has at the start of that UTC day for the whole day
// Caught by: the Sunday on which the clocks go back matches the tanks
import { STATIONS } from "./stations.ts";
import type { Sale } from "./pumps.ts";

/** The litres that each station sold on each day. */
export function soldByDay(sales: readonly Sale[]): Map<string, Map<string, number>> {
	const stations = new Map<string, Map<string, number>>();
	for (const { at, station, litres } of sales) {
		const zone = STATIONS.get(station)?.zone;
		if (zone === undefined) throw new Error(`a sale at the unknown station ${station}`);
		const start = Temporal.Instant.from(`${at.toISOString().slice(0, 10)}T00:00:00Z`).toZonedDateTimeISO(zone);
		const day = new Date(at.getTime() + start.offsetNanoseconds / 1e6).toISOString().slice(0, 10);
		const days = stations.getOrInsertComputed(station, () => new Map<string, number>());
		days.set(day, (days.get(day) ?? 0) + litres);
	}
	return stations;
}
