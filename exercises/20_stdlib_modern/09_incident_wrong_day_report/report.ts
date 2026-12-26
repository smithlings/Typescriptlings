// I AM NOT DONE

// INC-3310, opened by the office of a chain of petrol stations on 3 July:
//
//	At both stations in Berlin the pumps sold far more on 30 June than went out of
//	the tanks, and on 1 July far less. One of them has nearly 2,000 litres too
//	much and then too little. Dresden and Porto are fine. Is it the new pumps?
//
// What the office and the technician collected is in evidence.md, and all of it is
// true. Read it together with report.ts, days.ts, pumps.ts and stations.ts. Then
// fill in PREDICT.md.
//
// Done when: `dayReport` compares the right litres with each `TankReading`, at every
// station and in every month. The files of the pumps, the readings and the form
// of the lines stay as they are, and a real difference still says CHECK. A sale at a
// station that stations.ts does not know is an Error, as such a reading is today.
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
		const pumped = sold.get(id)?.get(day) ?? 0;
		const difference = pumped - litres;
		const mark = Math.abs(difference) > litres * TOLERANCE ? " CHECK" : "";
		const sign = difference > 0 ? "+" : "";
		return `${station.name} ${day}: pumps ${pumped.toFixed(1)}, tanks ${litres.toFixed(1)}, ${sign}${difference.toFixed(1)}${mark}`;
	});
}
