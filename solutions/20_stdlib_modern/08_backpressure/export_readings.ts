// A writable stream passes data on as fast as the disk or the client at the
// other end takes it. The rest waits in memory, and `write` says when that is
// too much: it returns false. It keeps the data all the same, so code that
// ignores the answer works. Then a client on a train asks for a year of
// readings, and the server runs out of memory.
//
//	if (!out.write(chunk)) await once(out, "drain"); // room again
//
// This line alone is not enough: if the client leaves, "drain" never comes. And a
// stream does not throw when it fails. It sends an "error" event, and if nobody
// listens for that, Node ends the process.
// The database can fail halfway as well. node:stream/promises has helpers that
// take care of more than one of these.
//
// Done when: `exportReadings` sends each `Reading` as one line of JSON, in order:
//  - While `out` is full it stops reading: at most 128 KB ever wait in memory.
//  - It ends `out`, and resolves when `out` has passed everything on.
//  - When `out` closes too early, with or without an error, it stops reading,
//    closes the source as soon as its current read is done, and rejects.
//  - When the source fails, it rejects with that error and destroys `out`, so
//    that nobody takes half an export for a whole one.
import type { Writable } from "node:stream";
import { pipeline } from "node:stream/promises";

export interface Reading {
	meter: string;
	kwh: number;
}

async function* lines(readings: AsyncIterable<Reading>): AsyncGenerator<string> {
	for await (const reading of readings) yield `${JSON.stringify(reading)}\n`;
}

/** Sends the readings, which come from a database cursor, to a client. */
export async function exportReadings(readings: AsyncIterable<Reading>, out: Writable): Promise<void> {
	await pipeline(lines(readings), out);
}
