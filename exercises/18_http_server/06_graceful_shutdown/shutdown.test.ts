import assert from "node:assert/strict";
import { createServer, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { test } from "node:test";
import { setImmediate as turn } from "node:timers/promises";
import { shutdown } from "./shutdown.ts";

test("a request in flight finishes, then the server stops accepting", async () => {
	const held = Promise.withResolvers<ServerResponse>();
	const server = createServer((_req, res) => held.resolve(res));
	await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
	const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/checkout`;

	try {
		const inFlight = fetch(url).then(
			(res) => res.text(),
			(err: unknown) => `failed: ${String(err)}`,
		);
		const res = await held.promise;
		const stopped = shutdown(server);
		let settled = false;
		const settle = (): void => {
			settled = true;
		};
		stopped.then(settle, settle);
		await turn();
		const settledEarly = settled;
		res.end("order placed");

		assert.equal(await inFlight, "order placed", "the checkout was cut off mid-request");
		assert.equal(settledEarly, false, "shutdown finished while a checkout was still being answered; the process would exit now");
		await stopped;
		await assert.rejects(fetch(url), "a stopped server must not accept new requests");
	} finally {
		server.closeAllConnections();
		server.close();
	}
});
