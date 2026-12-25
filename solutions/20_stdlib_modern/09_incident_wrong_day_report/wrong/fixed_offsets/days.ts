// Wrong: Porto gets one hour the whole year, so in winter its evening sales move to the next day
// Caught by: Porto at night in January matches the tanks
import type { Sale } from "./pumps.ts";

/** The litres that each station sold on each day. */
export function soldByDay(sales: readonly Sale[]): Map<string, Map<string, number>> {
	const stations = new Map<string, Map<string, number>>();
	for (const { at, station, litres } of sales) {
		const berlin = Temporal.Instant.fromEpochMilliseconds(at.getTime()).toZonedDateTimeISO("Europe/Berlin").offsetNanoseconds / 3.6e12;
		const hours = station === "porto" ? 1 : berlin;
		const day = new Date(at.getTime() + hours * 3_600_000).toISOString().slice(0, 10);
		const days = stations.getOrInsertComputed(station, () => new Map<string, number>());
		days.set(day, (days.get(day) ?? 0) + litres);
	}
	return stations;
}
