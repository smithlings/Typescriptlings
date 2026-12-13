import assert from "node:assert/strict";
import { createServer, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { test } from "node:test";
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
		res.end("order placed");

		assert.equal(await inFlight, "order placed", "the checkout was cut off mid-request");
		await stopped;
		await assert.rejects(fetch(url), "a stopped server must not accept new requests");
	} finally {
		server.closeAllConnections();
		server.close();
	}
});
