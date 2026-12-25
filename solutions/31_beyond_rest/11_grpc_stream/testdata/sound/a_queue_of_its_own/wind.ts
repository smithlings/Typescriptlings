// Sound: a listener and a queue of its own in place of `on`, and the abort wakes the loop
import type { EventEmitter } from "node:events";
import { type ConnectRouter, createClient, type Transport } from "@connectrpc/connect";
import { WindService } from "./wind_pb.ts";

/** Emits "gust" for each gust that it measures, and "off" when it is switched off. */
export type Mast = EventEmitter<{ gust: [kmh: number]; off: [] }>;

export function windRoutes(mastOf: (name: string) => Mast) {
	return (router: ConnectRouter): void => {
		router.service(WindService, {
			async *watch({ mast }, ctx) {
				const source = mastOf(mast);
				const waiting: number[] = [];
				let over = false;
				let wake = (): void => undefined;
				const gust = (kmh: number): void => {
					waiting.push(kmh);
					wake();
				};
				const end = (): void => {
					over = true;
					wake();
				};
				source.on("gust", gust).on("off", end);
				ctx.signal.addEventListener("abort", end);
				try {
					while (true) {
						for (const kmh of waiting.splice(0)) yield { kmh };
						if (waiting.length > 0) continue;
						if (over) return;
						await new Promise<void>((resolve) => {
							wake = resolve;
						});
					}
				} finally {
					source.off("gust", gust).off("off", end);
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
