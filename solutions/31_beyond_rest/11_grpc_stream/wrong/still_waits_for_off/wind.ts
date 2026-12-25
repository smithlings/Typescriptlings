// Wrong: the listener for "off" is never taken away, so each client leaves one on the mast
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
				const source = mastOf(mast);
				const stop = new AbortController();
				source.on("off", () => stop.abort("off"));
				ctx.signal.addEventListener("abort", () => stop.abort("left"));
				try {
					for await (const [kmh] of on(source, "gust", { signal: stop.signal })) yield { kmh };
				} catch (err) {
					if (!stop.signal.aborted) throw err;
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
