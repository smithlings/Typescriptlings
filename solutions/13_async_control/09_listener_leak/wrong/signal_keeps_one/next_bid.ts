// Wrong: cleans up the emitter, and trusts `once` to clean up a signal that never aborts
// Caught by: a signal that lives as long as the server does not collect listeners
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
		};
		bids.on("bid", onBid);
		signal.addEventListener("abort", onAbort, { once: true });
	});
}
