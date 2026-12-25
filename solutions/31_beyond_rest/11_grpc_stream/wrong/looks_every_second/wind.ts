// Wrong: the server looks once a second whether the client is still there
// Caught by: the server hears that a pilot has left, and does not look for it from time to time
import { type EventEmitter, on } from "node:events";
import { type ConnectRouter, createClient, type Transport } from "@connectrpc/connect";
import { WindService } from "./wind_pb.ts";

/** Emits "gust" for each gust that it measures, and "off" when it is switched off. */
export type Mast = EventEmitter<{ gust: [kmh: number]; off: [] }>;

export function windRoutes(mastOf: (name: string) => Mast) {
	return (router: ConnectRouter): void => {
		router.service(WindService, {
			async *watch({ mast }, ctx) {
				const gone = new AbortController();
				const look = setInterval(() => {
					if (ctx.signal.aborted) gone.abort();
				}, 1000);
				try {
					for await (const [kmh] of on(mastOf(mast), "gust", { close: ["off"], signal: gone.signal })) yield { kmh };
				} finally {
					clearInterval(look);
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
