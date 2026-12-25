// Wrong: a sale at a station that is not in the list is dropped without a word
// Caught by: a sale at an unknown station does not vanish
import { STATIONS } from "./stations.ts";
import type { Sale } from "./pumps.ts";

/** The litres that each station sold on each day. */
export function soldByDay(sales: readonly Sale[]): Map<string, Map<string, number>> {
	const stations = new Map<string, Map<string, number>>();
	for (const { at, station, litres } of sales) {
		const zone = STATIONS.get(station)?.zone;
		if (zone === undefined) continue;
		const day = Temporal.Instant.fromEpochMilliseconds(at.getTime()).toZonedDateTimeISO(zone).toPlainDate().toString();
		const days = stations.getOrInsertComputed(station, () => new Map<string, number>());
		days.set(day, (days.get(day) ?? 0) + litres);
	}
	return stations;
}
