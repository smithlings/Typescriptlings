// Sound: listens by hand, and settles only in the exit event
import { Worker } from "node:worker_threads";

/** The share of the fields under water, from 0 to 1. The signal aborts when the visitor leaves. */
export async function shareUnderWater(heights: Uint8Array, hours: number, signal: AbortSignal): Promise<number> {
	signal.throwIfAborted();
	const fields = heights.length;
	const worker = new Worker(new URL("./flood_worker.ts", import.meta.url), {
		workerData: { heights, hours },
		transferList: [heights.buffer as ArrayBuffer],
	});
	const { promise, resolve, reject } = Promise.withResolvers<number>();
	let flooded: number | undefined;
	let failure: unknown;
	const leave = (): void => {
		failure = signal.reason;
		void worker.terminate();
	};
	signal.addEventListener("abort", leave);
	worker.on("message", (n: number) => {
		flooded = n;
	});
	worker.on("error", (error) => {
		failure = error;
	});
	worker.on("exit", (code) => {
		signal.removeEventListener("abort", leave);
		if (failure !== undefined) reject(failure);
		else if (flooded === undefined) reject(new Error(`the worker ended without an answer, with code ${code}`));
		else resolve(flooded / fields);
	});
	return promise;
}
