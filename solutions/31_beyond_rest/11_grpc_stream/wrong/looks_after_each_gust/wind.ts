// Wrong: the server looks at the signal after each gust, and on a still day there is none
// Caught by: a pilot who leaves on a still day is not listened for any more
import { type EventEmitter, on } from "node:events";
import { type ConnectRouter, createClient, type Transport } from "@connectrpc/connect";
import { WindService } from "./wind_pb.ts";

/** Emits "gust" for each gust that it measures, and "off" when it is switched off. */
export type Mast = EventEmitter<{ gust: [kmh: number]; off: [] }>;

export function windRoutes(mastOf: (name: string) => Mast) {
	return (router: ConnectRouter): void => {
		router.service(WindService, {
			async *watch({ mast }, ctx) {
				for await (const [kmh] of on(mastOf(mast), "gust", { close: ["off"] })) {
					if (ctx.signal.aborted) return;
					yield { kmh };
				}
			},
		});
	};
}

export async function waitForCalm(transport: Transport, mast: string, maxKmh: number, signal: AbortSignal): Promise<number | undefined> {
	const client = createClient(WindService, transport);
	for await (const { kmh } of client.watch({ mast }, { signal })) {
		if (kmh <= maxKmh) return kmh;
	}
	return undefined;
}
