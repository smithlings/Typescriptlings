// Wrong: a pair waits for its slower half, and one slow meter holds up the rest
// Caught by: two meters are read at the same time, and a slow one does not hold up the others
import type { Limiter } from "./limiter.ts";
import { type Ask, readMeter } from "./reader.ts";

const WORKERS = 2;

export interface Parts {
	ask: Ask;
	limiter: Limiter;
	/** Keeps one reading for each meter and day. A second one replaces the first. */
	save: (meter: number, litres: number) => void;
	log: (line: string) => void;
}

/** Reads all meters and saves what the partner answers. */
export async function importReadings(meters: readonly number[], parts: Parts): Promise<void> {
	const { limiter, save, log } = parts;
	let next = 0;
	let saved = 0;
	let errors = 0;

	for (; next < meters.length; next += WORKERS) {
		while (limiter.isFull()) await limiter.nextSecond();
		await Promise.all(
			meters.slice(next, next + WORKERS).map(async (meter) => {
				try {
					save(meter, await readMeter(meter, parts));
					saved++;
				} catch (error) {
					errors++;
					log(`meter ${meter}: ${error}`);
				}
			}),
		);
	}
	log(`${saved} of ${meters.length} meters saved, ${errors} errors`);
}
