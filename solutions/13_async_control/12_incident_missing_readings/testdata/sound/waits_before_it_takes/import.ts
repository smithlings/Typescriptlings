// Sound: a worker takes a meter only when it may ask, so after a stop nobody holds one that was never read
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
			if (limiter.isFull()) {
				await limiter.nextSecond();
				continue;
			}
			const meter = meters[next++]!;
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
