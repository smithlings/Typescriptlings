// Wrong: right in stage 1, and each map is in memory twice
// Caught by: stage 2: the map moves to the worker and is not copied
import { once } from "node:events";
import { Worker } from "node:worker_threads";

/** The share of the fields under water, from 0 to 1. The signal aborts when the visitor leaves. */
export async function shareUnderWater(heights: Uint8Array, hours: number, signal: AbortSignal): Promise<number> {
	signal.throwIfAborted();
	const worker = new Worker(new URL("./flood_worker.ts", import.meta.url), { workerData: { heights, hours } });
	try {
		// Also rejects when the worker emits "error" and when the signal aborts.
		const [flooded] = (await once(worker, "message", { signal })) as [number];
		return flooded / heights.length;
	} finally {
		await worker.terminate();
	}
}
