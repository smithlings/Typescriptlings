// Sound: the worker gets the map in a message, catches the error and answers with a result
import { once } from "node:events";
import { Worker } from "node:worker_threads";
import type { Answer } from "./flood_worker.ts";

/** The share of the fields under water, from 0 to 1. The signal aborts when the visitor leaves. */
export async function shareUnderWater(heights: Uint8Array, hours: number, signal: AbortSignal): Promise<number> {
	signal.throwIfAborted();
	const worker = new Worker(new URL("./flood_worker.ts", import.meta.url));
	try {
		worker.postMessage({ heights, hours }, [heights.buffer as ArrayBuffer]);
		const [answer] = (await once(worker, "message", { signal })) as [Answer];
		if (!answer.ok) throw new Error(answer.message);
		return answer.share;
	} finally {
		await worker.terminate();
	}
}
