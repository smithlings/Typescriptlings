// Wrong: waits for the callback of end, and takes a client that left for one that has everything
// Caught by: a client that leaves after the last write is not taken for one that has everything
import { once } from "node:events";
import type { Writable } from "node:stream";

export interface Reading {
	meter: string;
	kwh: number;
}

/** Sends the readings, which come from a database cursor, to a client. */
export async function exportReadings(readings: AsyncIterable<Reading>, out: Writable): Promise<void> {
	const gone = new AbortController();
	const onClose = (): void => gone.abort(new Error("the client went away"));
	out.on("close", onClose);
	out.on("error", onClose);
	try {
		for await (const reading of readings) {
			gone.signal.throwIfAborted();
			if (!out.write(`${JSON.stringify(reading)}\n`)) await once(out, "drain", { signal: gone.signal });
		}
	} catch (err) {
		out.destroy();
		throw err;
	}
	out.off("close", onClose);
	out.off("error", onClose);
	await new Promise<void>((resolve) => out.end(() => resolve()));
}
