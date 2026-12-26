import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import { Code, ConnectError, createClient } from "@connectrpc/connect";
import { createGrpcTransport } from "@connectrpc/connect-node";
import { type RunningServer, serve } from "../_kit/grpc.ts";
import { DEADLINE_MS, partRoutes, priceOf, type Warehouse } from "./parts.ts";
import { PartService } from "./parts_pb.ts";

const searches = new Map<string, AbortSignal>();

const warehouse: Warehouse = {
	async findPrice(partNumber, signal) {
		searches.set(partNumber, signal);
		if (partNumber === "bolt") return 35;
		if (partNumber === "sample") return 0;
		if (partNumber === "broken") throw new Error("shelf 4 fell over");
		// These two are on the shelf at the back.
		if (partNumber.startsWith("gearbox")) {
			await sleep(5000, undefined, { signal, ref: false });
			return 90000;
		}
		return undefined;
	},
};

let server: RunningServer;
before(async () => {
	server = await serve(partRoutes(warehouse));
	// The first call opens the connection, and that must not count for the deadline.
	await createClient(PartService, server.transport).getPrice({ partNumber: "bolt" });
});
after(() => server.stop());

/** What came of it, as text. Stops waiting long after the deadline. */
async function outcome(work: Promise<unknown>): Promise<string> {
	const settled = work.then(
		(value) => `gave ${JSON.stringify(value)}`,
		(err: unknown) => `rejected with ${String(err)}`,
	);
	return Promise.race([settled, sleep(DEADLINE_MS * 5, "was still waiting", { ref: false })]);
}

test("a part has a price, and it can be 0", async () => {
	assert.equal(await priceOf(server.transport, "bolt"), 35);
	assert.equal(await priceOf(server.transport, "sample"), 0);
});

test("the server says NotFound for a part that does not exist", async () => {
	const err = await createClient(PartService, server.transport)
		.getPrice({ partNumber: "unicorn" })
		.then(
			() => assert.fail("the server answered with a price for a part that does not exist"),
			(err: unknown) => ConnectError.from(err),
		);
	assert.equal(Code[err.code], "NotFound", "every client has to see from the code that there is no such part");
});

test("a part that does not exist has no price", async () => {
	assert.equal(await outcome(priceOf(server.transport, "unicorn")), "gave undefined");
});

test("a slow warehouse: the client gives up at the deadline", async () => {
	const start = performance.now();
	const got = await outcome(priceOf(server.transport, "gearbox"));
	assert.equal(got, 'gave "try later"', `the warehouse needs 5 seconds, and priceOf ${got}`);
	const waited = performance.now() - start;
	assert.ok(waited > DEADLINE_MS * 0.8, `the server has ${DEADLINE_MS} ms, and the client gave up after ${Math.round(waited)}`);
});

test("the warehouse stops its search when the client has given up", async () => {
	await outcome(priceOf(server.transport, "gearbox-2"));
	await sleep(100);
	const signal = searches.get("gearbox-2");
	assert.equal(signal?.aborted, true, "nobody waits for the price any more, and the search goes on");
});

test("a server that is not there", async () => {
	const got = await outcome(priceOf(createGrpcTransport({ baseUrl: "http://127.0.0.1:1" }), "bolt"));
	assert.equal(got, 'gave "try later"', `nobody listens at that address, and priceOf ${got}`);
});

test("a server with a mistake in it is not a reason to try later", async () => {
	const got = await outcome(priceOf(server.transport, "broken"));
	assert.match(got, /^rejected/, `the warehouse threw an error, and priceOf ${got}`);
});
