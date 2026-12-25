// Wrong: ends the stream in a finally block, so half an export looks like a whole one
// Caught by: a failing database is reported, and the client does not get a normal end
import { once } from "node:events";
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
			if (!out.write(`${JSON.stringify(reading)}\n`)) await Promise.race([once(out, "drain"), done]);
		}
	} finally {
		out.end();
	}
	await done;
}
