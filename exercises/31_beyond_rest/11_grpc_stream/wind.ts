// I AM NOT DONE

// One gRPC request can have many answers, each sent when it is known. In the contract
// that is `returns (stream Gust)`. The method of the server is then an async generator,
// and the client reads with `for await`:
//
//	async *count({ to }, ctx) { for (let n = 1; n <= to; n++) yield { n }; }   on the server
//	for await (const { n } of client.count({ to: 3 })) console.log(n);         on the client
//
// A client can leave before the end: its loop stops, or the `signal` that it gave to the
// call aborts, as in `client.count({ to: 3 }, { signal })`. On the server, `ctx.signal`
// aborts then.
//
// `on` from node:events makes a loop out of the events of an emitter. With `close`, the
// loop ends at another event:
//
//	for await (const [guest] of on(door, "open", { close: ["locked"] })) greet(guest);
//
// Paragliders wait at a launch site until the wind of the mast is calm enough, and most
// of them leave the page before that. On still days the server gets slower by the hour.
//
// Done when: `windRoutes` serves the `WindService`, and `waitForCalm` asks it:
//  - The server sends each gust of that `Mast` at once. The stream ends without an error
//    when the mast is switched off.
//  - When a client has left, the server stops listening to the mast for that client at once, to
//    "gust" and to "off", also when there is no wind. It hears that the client has left, and
//    does not look for it from time to time.
//  - `waitForCalm` resolves with the first gust of at most `maxKmh`, and then its stream
//    is over on the server too. It gives undefined if the mast is switched off before.
//  - It rejects when its `signal` aborts, and leaves the stream. It rejects when the call fails.
import { type EventEmitter, on } from "node:events";
import { type ConnectRouter, createClient, type Transport } from "@connectrpc/connect";
import { WindService } from "./wind_pb.ts";

/** Emits "gust" for each gust that it measures, and "off" when it is switched off. */
export type Mast = EventEmitter<{ gust: [kmh: number]; off: [] }>;

export function windRoutes(mastOf: (name: string) => Mast) {
	return (router: ConnectRouter): void => {
		router.service(WindService, {
			async *watch({ mast }) {
				for await (const [kmh] of on(mastOf(mast), "gust", { close: ["off"] })) yield { kmh };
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
