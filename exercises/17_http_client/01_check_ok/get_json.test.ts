import assert from "node:assert/strict";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { type TestContext, test } from "node:test";

async function serve(t: TestContext, handler: (req: IncomingMessage, res: ServerResponse) => void): Promise<string> {
	const server = createServer(handler);
	await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
	t.after(() => {
		server.closeAllConnections();
		server.close();
	});
	return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

function json(res: ServerResponse, status: number, body: unknown): void {
	res.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(body));
}

import { getJSON } from "./get_json.ts";

test("a 200 response is parsed", async (t) => {
	const base = await serve(t, (_req, res) => json(res, 200, { id: "p1" }));
	assert.deepEqual(await getJSON(`${base}/products/p1`), { id: "p1" });
});

test("a 404 rejects instead of returning the error body as data", async (t) => {
	const base = await serve(t, (_req, res) => json(res, 404, { error: "not found" }));
	await assert.rejects(getJSON(`${base}/products/nope`), /404/, "a 404 resolved with the error body as if it were the product");
});

test("a 500 rejects", async (t) => {
	const base = await serve(t, (_req, res) => json(res, 500, { error: "boom" }));
	await assert.rejects(
		getJSON(`${base}/products/p1`),
		new RegExp(`GET ${base}/products/p1: 500`),
		`a 500 should reject with a message containing "GET ${base}/products/p1: 500"`,
	);
});
