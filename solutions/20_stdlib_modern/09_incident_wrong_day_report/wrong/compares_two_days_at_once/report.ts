// Wrong: the sum of two days hides the symptom, and a leak as well
// Caught by: the night of the queue: 30 June and 1 July both match the tanks
import { soldByDay } from "./days.ts";
import { readPumps } from "./pumps.ts";
import { STATIONS } from "./stations.ts";

/** What went out of the tanks of a station from one midnight to the next, by the clock in the shop. */
export interface TankReading {
	station: string;
	/** Such as "2026-06-30". */
	day: string;
	litres: number;
}

/** Pumps and tanks both measure to about 0.3%. A larger difference is a leak, a theft or a fault. */
const TOLERANCE = 0.005;

/** One line for each reading, in the order of the readings. */
export function dayReport(pumpFile: string, readings: readonly TankReading[]): string[] {
	const sold = soldByDay(readPumps(pumpFile));
	return readings.map(({ station: id, day, litres }) => {
		const station = STATIONS.get(id);
		if (station === undefined) throw new Error(`a reading for the unknown station ${id}`);
		const before = new Date(Date.parse(day) - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
		const pumped = ((sold.get(id)?.get(day) ?? 0) + (sold.get(id)?.get(before) ?? 0)) / 2;
		const difference = pumped - litres;
		const mark = Math.abs(difference) > litres * TOLERANCE ? " CHECK" : "";
		const sign = difference > 0 ? "+" : "";
		return `${station.name} ${day}: pumps ${pumped.toFixed(1)}, tanks ${litres.toFixed(1)}, ${sign}${difference.toFixed(1)}${mark}`;
	});
}
