// Wrong: a second round finds the missing meters and pays for the same ones twice
// Caught by: the partner is asked once for each meter, whatever the limit is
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
	let list = meters;
	let next = 0;
	const done = new Set<number>();
	let errors = 0;

	async function worker(): Promise<void> {
		while (next < list.length) {
			const meter = list[next]!;
			while (limiter.isFull()) await limiter.nextSecond();
			next++;
			try {
				save(meter, await readMeter(meter, parts));
				done.add(meter);
			} catch (error) {
				errors++;
				log(`meter ${meter}: ${error}`);
			}
		}
	}

	for (let round = 0; round < 3; round++) {
		await Promise.all(Array.from({ length: WORKERS }, worker));
		list = meters.filter((meter) => !done.has(meter));
		next = 0;
	}
	log(`${done.size} of ${meters.length} meters saved, ${errors} errors`);
}
