// Wrong: without the wait nothing is skipped, and the partner gets more requests than it allows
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
	const { save, log } = parts;
	let next = 0;
	let saved = 0;
	let errors = 0;

	async function worker(): Promise<void> {
		while (next < meters.length) {
			const meter = meters[next]!;
			next++;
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
