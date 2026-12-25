// INC-0507. From the water company, Thursday morning:
//
//	"Every night the import fetches yesterday's reading of all 6,000 meters from our
//	partner. For some days now, some meters have none in the morning. They are others each
//	day, and when I ask the partner's website for one of them, the reading is there. The import says
//	that everything went well. We send the bills on Monday. Please find out what
//	happens to them."
//
// evidence.md is what people have collected. Everything in it is true, and not all of
// it matters.
//
// Done when: after `importReadings`, every meter has its reading.
// - The partner (`Ask`) is asked once for each meter, because each answer costs a cent. After
//   a time-out it is asked again, up to three times in all. That part works.
// - Two meters are read at the same time, as now. One slow answer does not hold up the rest.
// - When the `Limiter` is full, nobody asks for a new meter before the next second.
// - A meter that fails three times is an error in the log, and the others are still read.
// - The last line of the log counts the readings that were saved.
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

	async function worker(): Promise<void> {
		while (next < meters.length) {
			// Reading the number and moving it on belong together. During an await, the other worker is at work.
			const meter = meters[next++]!;
			while (limiter.isFull()) await limiter.nextSecond();
			try {
				save(meter, await readMeter(meter, parts));
				saved++;
			} catch (error) {
				errors++;
				log(`meter ${meter}: ${error}`);
			}
		}
	}

	await Promise.all(Array.from({ length: WORKERS }, worker));
	log(`${saved} of ${meters.length} meters saved, ${errors} errors`);
}
