// An emitter keeps every listener, and all that the listener uses, until
// somebody takes it off again. So does an AbortSignal:
//
//	lamp.on("change", show);
//	lamp.off("change", show); // the same function, or nothing happens
//
// Node warns when an emitter has more than ten listeners for one event. An
// auction page has hundreds of visitors at once, so a colleague switched the
// warning off. Each page waits in `nextBid` for the next bid on its lot. The
// server gets slower with every hour, and nothing tells you why.
//
// Done when: `nextBid` resolves with the next `Bid` on its own lot, and:
//  - It rejects when `signal` aborts, also when that was before the call.
//  - Once it has settled, it has no listener left, neither on the emitter from
//    `createBids` nor on `signal`. The page of somebody else keeps its own.
import { EventEmitter } from "node:events";

export interface Bid {
	lot: string;
	cents: number;
}

export type Bids = EventEmitter<{ bid: [Bid] }>;

/** Every bid in the house is emitted here, as long as the server runs. */
export function createBids(): Bids {
	const bids: Bids = new EventEmitter();
	bids.setMaxListeners(0); // one for each visitor is fine, and the warning filled the log
	return bids;
}

/** The next bid on a lot. The signal aborts when the visitor leaves or the server stops. */
export function nextBid(bids: Bids, lot: string, signal: AbortSignal): Promise<Bid> {
	return new Promise((resolve, reject) => {
		signal.throwIfAborted(); // an abort that is over does not call the listener
		const onBid = (bid: Bid): void => {
			if (bid.lot !== lot) return;
			stop();
			resolve(bid);
		};
		const onAbort = (): void => {
			stop();
			reject(signal.reason);
		};
		const stop = (): void => {
			bids.off("bid", onBid);
			signal.removeEventListener("abort", onAbort);
		};
		bids.on("bid", onBid);
		signal.addEventListener("abort", onAbort);
	});
}
