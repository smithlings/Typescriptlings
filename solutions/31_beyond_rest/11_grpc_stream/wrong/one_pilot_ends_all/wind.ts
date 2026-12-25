// Wrong: when one client leaves, the listeners of all are taken off
// Caught by: one pilot leaves, and the other one still gets the wind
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
				ctx.signal.addEventListener("abort", () => source.removeAllListeners("gust"));
				for await (const [kmh] of on(source, "gust", { close: ["off"], signal: ctx.signal })) yield { kmh };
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
