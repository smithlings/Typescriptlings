// Wrong: the list of the caller is empty afterwards
// Caught by: the list of the caller stays as it is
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
	const count = meters.length;
	let saved = 0;
	let errors = 0;

	async function worker(): Promise<void> {
		while (meters.length > 0) {
			const meter = (meters as number[]).shift()!;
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
	log(`${saved} of ${count} meters saved, ${errors} errors`);
}
