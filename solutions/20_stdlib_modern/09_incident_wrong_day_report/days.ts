import type { Sale } from "./pumps.ts";
import { STATIONS } from "./stations.ts";

/** The day on the calendar in the shop, such as "2026-07-01". A `Date` is only a moment and has no day. */
function dayAt(at: Date, station: string): string {
	const zone = STATIONS.get(station)?.zone;
	if (zone === undefined) throw new Error(`a sale at the unknown station ${station}`);
	return at.toTemporalInstant().toZonedDateTimeISO(zone).toPlainDate().toString();
}

/** The litres that each station sold on each day. */
export function soldByDay(sales: readonly Sale[]): Map<string, Map<string, number>> {
	const stations = new Map<string, Map<string, number>>();
	for (const { at, station, litres } of sales) {
		const day = dayAt(at, station);
		// The Map of this station. If there is none yet, the function makes one, and it is stored.
		const days = stations.getOrInsertComputed(station, () => new Map<string, number>());
		days.set(day, (days.get(day) ?? 0) + litres);
	}
	return stations;
}
