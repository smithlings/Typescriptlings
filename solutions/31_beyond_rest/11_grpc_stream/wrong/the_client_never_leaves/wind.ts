// Wrong: waitForCalm looks at its signal after each gust, and while it waits nobody tells the call
// Caught by: a pilot who stops waiting gets an error, and the stream is over
import { type EventEmitter, on } from "node:events";
import { type ConnectRouter, createClient, type Transport } from "@connectrpc/connect";
import { WindService } from "./wind_pb.ts";

/** Emits "gust" for each gust that it measures, and "off" when it is switched off. */
export type Mast = EventEmitter<{ gust: [kmh: number]; off: [] }>;

export function windRoutes(mastOf: (name: string) => Mast) {
	return (router: ConnectRouter): void => {
		router.service(WindService, {
			async *watch({ mast }, ctx) {
				for await (const [kmh] of on(mastOf(mast), "gust", { close: ["off"], signal: ctx.signal })) yield { kmh };
			},
		});
	};
}

export async function waitForCalm(transport: Transport, mast: string, maxKmh: number, signal: AbortSignal): Promise<number | undefined> {
	const client = createClient(WindService, transport);
	for await (const { kmh } of client.watch({ mast })) {
		signal.throwIfAborted();
		if (kmh <= maxKmh) return kmh;
	}
	return undefined;
}
