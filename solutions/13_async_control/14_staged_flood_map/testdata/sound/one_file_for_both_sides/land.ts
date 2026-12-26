// Sound: the file starts itself as the worker
import { once } from "node:events";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { floodedAfter } from "./flood.ts";

/** The share of the fields under water, from 0 to 1. The signal aborts when the visitor leaves. */
export async function shareUnderWater(heights: Uint8Array, hours: number, signal: AbortSignal): Promise<number> {
	signal.throwIfAborted();
	const fields = heights.length;
	await using worker = new Worker(new URL(import.meta.url), {
		workerData: { heights, hours },
		transferList: [heights.buffer as ArrayBuffer],
	});
	const [flooded] = (await once(worker, "message", { signal })) as [number];
	return flooded / fields;
}

if (!isMainThread) parentPort?.postMessage(floodedAfter(workerData.heights, workerData.hours));
