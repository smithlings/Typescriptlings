// Wrong: lets others have a turn first, and then computes on the same thread
// Caught by: the share is right, and the thread of the server has not computed it
import { setImmediate } from "node:timers/promises";
import { floodedAfter } from "./flood.ts";

/** The share of the fields under water, from 0 to 1. The signal aborts when the visitor leaves. */
export async function shareUnderWater(heights: Uint8Array, hours: number, signal: AbortSignal): Promise<number> {
	signal.throwIfAborted();
	await setImmediate();
	signal.throwIfAborted();
	return floodedAfter(heights, hours) / heights.length;
}
