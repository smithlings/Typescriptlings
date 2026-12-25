// This exercise grows in stages: the runner opens the next one when this one passes.
//
// The website of a town shows how much of a piece of land is under water after some hours
// of rain. The model in flood.ts needs seconds for that, in one go, and meanwhile the
// server answers nobody. Making the function async has not changed that.
//
// A worker is a second JavaScript engine in the same process. It has a thread, an event loop
// and variables of its own, and it runs the file that you name. The two send each other messages.
// `Worker`, `workerData` and `parentPort` come from "node:worker_threads":
//
//	const worker = new Worker(new URL("./spelling.ts", import.meta.url), { workerData: text });
//	worker.on("message", (mistakes: number) => { ... }); // there are also "error" and "exit"
//	await worker.terminate(); // stops it, also in the middle of a loop
//
//	parentPort?.postMessage(countMistakes(workerData)); // in spelling.ts, back to the starter
//
// Done when: `shareUnderWater` passes the tests of every stage. In stage 1:
//  - The model runs in a worker. `counted` in flood.ts stays at 0 on the thread of the server.
//  - When the model throws, the promise rejects with an error that has the same message.
//  - When the signal aborts, before the call or in the middle of the work, it rejects at once.
//  - The server allows a few of these calls at a time, and a settled one makes room for the next. So
//    whenever the promise settles, its worker has ended.
import { once } from "node:events";
import { Worker } from "node:worker_threads";

/** The share of the fields under water, from 0 to 1. The signal aborts when the visitor leaves. */
export async function shareUnderWater(heights: Uint8Array, hours: number, signal: AbortSignal): Promise<number> {
	signal.throwIfAborted();
	const fields = heights.length; // 0 as soon as the map has moved
	const worker = new Worker(new URL("./flood_worker.ts", import.meta.url), {
		workerData: { heights, hours },
		transferList: [heights.buffer as ArrayBuffer],
	});
	try {
		// Also rejects when the worker emits "error" and when the signal aborts. The model always answers
		// or throws. A worker that may end without either needs a listener for "exit" too.
		const [flooded] = (await once(worker, "message", { signal })) as [number];
		return flooded / fields;
	} finally {
		await worker.terminate();
	}
}
