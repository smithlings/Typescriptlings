import type { Limiter } from "./limiter.ts";

/** Asks the partner for the reading of one meter, in litres. Rejects after ten seconds without an answer. */
export type Ask = (meter: number) => Promise<number>;

const TRIES = 6;

export interface ReaderParts {
	ask: Ask;
	limiter: Limiter;
	log: (line: string) => void;
}

export async function readMeter(meter: number, { ask, limiter, log }: ReaderParts): Promise<number> {
	for (let attempt = 1; ; attempt++) {
		limiter.use();
		try {
			return await ask(meter);
		} catch (error) {
			if (attempt === TRIES) throw error;
			log(`meter ${meter}: ${error}, trying again`);
		}
	}
}
