import { parentPort } from "node:worker_threads";
import { floodedAfter } from "./flood.ts";

export type Answer = { ok: true; share: number } | { ok: false; message: string };

parentPort?.on("message", ({ heights, hours }: { heights: Uint8Array; hours: number }) => {
	let answer: Answer;
	try {
		answer = { ok: true, share: floodedAfter(heights, hours) / heights.length };
	} catch (error) {
		answer = { ok: false, message: Error.isError(error) ? error.message : String(error) };
	}
	parentPort?.postMessage(answer);
});
