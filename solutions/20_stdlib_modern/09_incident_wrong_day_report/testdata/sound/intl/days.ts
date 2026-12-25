// Sound: gets the day in the station's zone from Intl.DateTimeFormat, so it also runs where Temporal does not exist yet

import type { Sale } from "./pumps.ts";
import { STATIONS } from "./stations.ts";

/** The litres that each station sold on each day. */
export function soldByDay(sales: readonly Sale[]): Map<string, Map<string, number>> {
	const stations = new Map<string, Map<string, number>>();
	for (const { at, station, litres } of sales) {
		const zone = STATIONS.get(station)?.zone;
		if (zone === undefined) throw new Error(`a sale at the unknown station ${station}`);
		const parts = new Intl.DateTimeFormat("en", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(at);
		const part = (type: string): string => parts.find((p) => p.type === type)?.value ?? "";
		const day = `${part("year")}-${part("month")}-${part("day")}`;
		const days = stations.getOrInsertComputed(station, () => new Map<string, number>());
		days.set(day, (days.get(day) ?? 0) + litres);
	}
	return stations;
}
