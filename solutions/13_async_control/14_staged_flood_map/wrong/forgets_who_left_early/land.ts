// Wrong: a signal that has aborted already calls no listener
// Caught by: a visitor who leaves stops the work
import { Worker } from "node:worker_threads";

/** The share of the fields under water, from 0 to 1. The signal aborts when the visitor leaves. */
export async function shareUnderWater(heights: Uint8Array, hours: number, signal: AbortSignal): Promise<number> {
	const fields = heights.length;
	const worker = new Worker(new URL("./flood_worker.ts", import.meta.url), {
		workerData: { heights, hours },
		transferList: [heights.buffer as ArrayBuffer],
	});
	const { promise, resolve, reject } = Promise.withResolvers<number>();
	const leave = (): void => reject(signal.reason);
	signal.addEventListener("abort", leave);
	worker.once("message", (flooded: number) => resolve(flooded / fields));
	worker.once("error", reject);
	try {
		return await promise;
	} finally {
		signal.removeEventListener("abort", leave);
		await worker.terminate();
	}
}
