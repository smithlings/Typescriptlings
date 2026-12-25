// Wrong: reports every failure, and still ignores what write returns
// Caught by: readings stay in the database while the client is busy
import type { Writable } from "node:stream";
import { finished } from "node:stream/promises";

export interface Reading {
	meter: string;
	kwh: number;
}

/** Sends the readings, which come from a database cursor, to a client. */
export async function exportReadings(readings: AsyncIterable<Reading>, out: Writable): Promise<void> {
	const done = finished(out);
	done.catch(() => undefined);
	try {
		for await (const reading of readings) {
			if (out.destroyed) break;
			out.write(`${JSON.stringify(reading)}\n`);
		}
		out.end();
		await done;
	} catch (err) {
		out.destroy();
		throw err;
	}
}
