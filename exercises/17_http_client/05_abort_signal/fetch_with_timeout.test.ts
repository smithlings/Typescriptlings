import assert from "node:assert/strict";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { type TestContext, test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";

async function serve(t: TestContext, handler: (req: IncomingMessage, res: ServerResponse) => void): Promise<string> {
	const server = createServer(handler);
	await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
	t.after(() => {
		server.closeAllConnections();
		server.close();
	});
	return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

import { getText } from "./fetch_with_timeout.ts";

test("a request that answers in time is returned", async (t) => {
	const base = await serve(t, (_req, res) => res.end("pong"));
	assert.equal(await getText(`${base}/ping`, { signal: new AbortController().signal, timeoutMs: 10_000 }), "pong");
});

test("the caller's abort stops a request that is still waiting", async (t) => {
	const controller = new AbortController();
	const held = Promise.withResolvers<ServerResponse>();
	const base = await serve(t, (_req, res) => held.resolve(res));

	const request = getText(`${base}/slow-report`, { signal: controller.signal, timeoutMs: 10_000 });
	const res = await held.promise;
	controller.abort();
	res.end("too late");

	await assert.rejects(
		request,
		{ name: "AbortError" },
		"the caller aborted, but the request kept waiting and resolved with the late answer",
	);
});

test("a request nobody answers is given up after timeoutMs", async (t) => {
	const base = await serve(t, () => {});
	const request = getText(`${base}/stuck`, { signal: new AbortController().signal, timeoutMs: 20 }).then(
		() => "answered",
		() => "gave up",
	);
	// Only a request that ignores timeoutMs is still waiting when these two seconds are over.
	const outcome = await Promise.race([request, sleep(2_000, "still waiting", { ref: false })]);
	assert.equal(outcome, "gave up", `with timeoutMs 20, the request was "${outcome}" after two seconds`);
});
