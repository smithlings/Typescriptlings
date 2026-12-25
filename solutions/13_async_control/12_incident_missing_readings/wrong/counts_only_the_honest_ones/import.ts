// Wrong: the last line of the log is right now, and the meters are still missing
// Caught by: every meter has its reading, with a limit of 12 a second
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
	const done = new Set<number>();
	let errors = 0;

	async function worker(): Promise<void> {
		while (next < meters.length) {
			const meter = meters[next]!;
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

	await Promise.all(Array.from({ length: WORKERS }, worker));
	log(`${done.size} of ${meters.length} meters saved, ${errors} errors`);
}
