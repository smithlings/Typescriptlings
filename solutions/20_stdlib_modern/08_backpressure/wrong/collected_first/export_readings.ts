// Wrong: reads the whole export into memory before it sends the first line
// Caught by: readings stay in the database while the client is busy
import { Readable, type Writable } from "node:stream";
import { pipeline } from "node:stream/promises";

export interface Reading {
	meter: string;
	kwh: number;
}

/** Sends the readings, which come from a database cursor, to a client. */
export async function exportReadings(readings: AsyncIterable<Reading>, out: Writable): Promise<void> {
	const all = await Array.fromAsync(readings, (reading) => `${JSON.stringify(reading)}\n`);
	await pipeline(Readable.from(all), out);
}
