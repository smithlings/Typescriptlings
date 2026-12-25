import { parentPort, workerData } from "node:worker_threads";
import { floodedAfter } from "./flood.ts";

parentPort?.on("message", (text) => {
	if (text === "stop") process.exit();
});
const { heights, hours } = workerData as { heights: Uint8Array; hours: number };
parentPort?.postMessage(floodedAfter(heights, hours));
