import { parentPort, workerData } from "node:worker_threads";
import { floodedAfter } from "./flood.ts";

const { heights, hours } = workerData as { heights: Uint8Array; hours: number };
parentPort?.postMessage(floodedAfter(heights, hours));
