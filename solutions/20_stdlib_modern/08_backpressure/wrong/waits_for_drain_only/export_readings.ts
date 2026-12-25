// Wrong: waits for "drain", which never comes when the client goes away
// Caught by: the export stops when the client goes away
import { once } from "node:events";
import type { Writable } from "node:stream";
import { finished } from "node:stream/promises";

export interface Reading {
	meter: string;
	kwh: number;
}

/** Sends the readings, which come from a database cursor, to a client. */
export async function exportReadings(readings: AsyncIterable<Reading>, out: Writable): Promise<void> {
	try {
		for await (const reading of readings) {
			if (!out.write(`${JSON.stringify(reading)}\n`)) await once(out, "drain");
		}
		out.end();
		await finished(out);
	} catch (err) {
		out.destroy();
		throw err;
	}
}
