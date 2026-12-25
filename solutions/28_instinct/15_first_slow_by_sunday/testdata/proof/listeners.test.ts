import assert from "node:assert/strict";
import { EventEmitter, once } from "node:events";
import { createServer, type IncomingMessage, ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { test } from "node:test";
import { queryObjects } from "node:v8";

const VISITS = 40;

type Follow = (bids: EventEmitter, res: ServerResponse) => void;

const follow: Follow = (bids, res) => {
	res.writeHead(200, { "content-type": "text/event-stream" });
	const onBid = (bid: unknown) => res.write(`data: ${JSON.stringify(bid)}\n\n`);
	bids.on("bid", onBid);
};

const repaired: Follow = (bids, res) => {
	res.writeHead(200, { "content-type": "text/event-stream" });
	const onBid = (bid: unknown) => res.write(`data: ${JSON.stringify(bid)}\n\n`);
	bids.on("bid", onBid);
	res.on("close", () => bids.off("bid", onBid));
};

/** Lets visitors come, see one bid and leave. Says what is left when all connections are closed. */
async function afterVisits(handler: Follow): Promise<{ listeners: number; responses: number }> {
	const bids = new EventEmitter();
	bids.setMaxListeners(0);
	const server = createServer((_req: IncomingMessage, res) => {
		handler(bids, res);
		res.flushHeaders();
	});
	server.listen(0, "127.0.0.1");
	await once(server, "listening");
	const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/sales/live`;
	const before = queryObjects(ServerResponse, { format: "count" });
	for (let i = 0; i < VISITS; i++) {
		const visitor = new AbortController();
		const closed = once(server, "connection").then(([socket]) => once(socket, "close"));
		const response = await fetch(url, { signal: visitor.signal });
		const reader = response.body!.getReader();
		bids.emit("bid", { lot: 7, euros: 100 + i });
		assert.match(new TextDecoder().decode((await reader.read()).value), /"lot":7/);
		visitor.abort();
		await closed;
	}
	bids.emit("bid", { lot: 7, euros: 500 });
	await new Promise(setImmediate);
	const left = { listeners: bids.listenerCount("bid"), responses: queryObjects(ServerResponse, { format: "count" }) - before };
	server.close();
	await once(server, "close");
	return left;
}

test("a listener and a response stay for each visitor who has gone", async () => {
	const left = await afterVisits(follow);
	assert.equal(left.listeners, VISITS);
	assert.ok(left.responses >= VISITS, `${left.responses} responses are still in memory`);
});

test("with the close handler nothing piles up", async () => {
	const left = await afterVisits(repaired);
	assert.equal(left.listeners, 0);
	assert.ok(left.responses <= 2, `${left.responses} responses are still in memory`);
});
