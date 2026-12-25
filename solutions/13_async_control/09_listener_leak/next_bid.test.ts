import assert from "node:assert/strict";
import { getEventListeners } from "node:events";
import { test } from "node:test";
import { setImmediate as turn } from "node:timers/promises";
import { type Bid, createBids, nextBid } from "./next_bid.ts";

const open = (): AbortSignal => new AbortController().signal;

/** How a promise stands once everything that can happen has happened. */
async function stateOf(promise: Promise<Bid>): Promise<string> {
	let state = "still waiting";
	promise.then(
		(bid) => {
			state = `${bid.cents} for ${bid.lot}`;
		},
		() => {
			state = "rejected";
		},
	);
	for (let i = 0; i < 20; i++) await turn();
	return state;
}

test("a page gets the next bid on its own lot", async () => {
	const bids = createBids();
	const next = nextBid(bids, "lot 7", open());
	bids.emit("bid", { lot: "lot 3", cents: 100 });
	bids.emit("bid", { lot: "lot 7", cents: 2000 });
	bids.emit("bid", { lot: "lot 7", cents: 2500 });
	assert.equal(await stateOf(next), "2000 for lot 7");
});

test("a page that has its bid does not listen any more", async () => {
	const bids = createBids();
	for (let i = 1; i <= 50; i++) {
		const next = nextBid(bids, "lot 7", open());
		bids.emit("bid", { lot: "lot 3", cents: i });
		bids.emit("bid", { lot: "lot 7", cents: i });
		await next;
	}
	const left = bids.listenerCount("bid");
	assert.equal(left, 0, `50 pages got their bid, and ${left} listeners are called for every further one`);
});

test("a visitor who leaves takes the listener along", async () => {
	const bids = createBids();
	const visit = new AbortController();
	const next = nextBid(bids, "lot 7", visit.signal);
	visit.abort();
	assert.equal(await stateOf(next), "rejected");
	assert.equal(bids.listenerCount("bid"), 0, "the visitor is gone, and the page still listens for bids");
});

test("a signal that lives as long as the server does not collect listeners", async () => {
	const bids = createBids();
	const server = new AbortController();
	for (let i = 1; i <= 50; i++) {
		const next = nextBid(bids, "lot 7", server.signal);
		bids.emit("bid", { lot: "lot 3", cents: i });
		bids.emit("bid", { lot: "lot 7", cents: i });
		await next;
	}
	const left = getEventListeners(server.signal, "abort").length;
	assert.equal(left, 0, `50 pages got their bid, and the signal still holds ${left} listeners`);
});

test("a visitor who left before the call is not waited for", async () => {
	const bids = createBids();
	const signal = AbortSignal.abort();
	let next: Promise<Bid> | undefined;
	assert.doesNotThrow(() => {
		next = nextBid(bids, "lot 7", signal);
	}, "nextBid should return a promise that rejects, and it threw");
	assert.ok(next !== undefined);
	assert.equal(await stateOf(next), "rejected", "the signal had aborted before the call");
	assert.equal(bids.listenerCount("bid"), 0);
	assert.equal(getEventListeners(signal, "abort").length, 0);
});

test("the other pages keep waiting", async () => {
	const bids = createBids();
	const visit = new AbortController();
	const leaving = nextBid(bids, "lot 7", visit.signal);
	const done = nextBid(bids, "lot 3", open());
	const waiting = nextBid(bids, "lot 7", open());
	visit.abort();
	bids.emit("bid", { lot: "lot 3", cents: 100 });
	assert.deepEqual([await stateOf(leaving), await stateOf(done)], ["rejected", "100 for lot 3"]);
	bids.emit("bid", { lot: "lot 7", cents: 900 });
	assert.equal(await stateOf(waiting), "900 for lot 7", "two other pages were done, and this one lost its listener");
});
