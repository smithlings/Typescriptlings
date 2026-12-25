// Wrong: a worker that computes does not read its messages
// Caught by: a visitor who leaves stops the work
import { once } from "node:events";
import { Worker } from "node:worker_threads";

/** The share of the fields under water, from 0 to 1. The signal aborts when the visitor leaves. */
export async function shareUnderWater(heights: Uint8Array, hours: number, signal: AbortSignal): Promise<number> {
	signal.throwIfAborted();
	const fields = heights.length;
	const worker = new Worker(new URL("./flood_worker.ts", import.meta.url), {
		workerData: { heights, hours },
		transferList: [heights.buffer as ArrayBuffer],
	});
	try {
		const [flooded] = (await once(worker, "message", { signal })) as [number];
		return flooded / fields;
	} finally {
		worker.postMessage("stop");
	}
}
