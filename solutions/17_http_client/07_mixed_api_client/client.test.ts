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

import { HttpError, OrdersClient } from "./client.ts";

function ordersAPI(req: IncomingMessage, res: ServerResponse): void {
	if (req.url === "/orders/o1") json(res, 200, { id: "o1", totalCents: 4200 });
	else if (req.url === "/orders/down") json(res, 503, { error: "maintenance" });
	else json(res, 404, { error: "not found" });
}

test("an order is fetched and checked", async (t) => {
	const client = new OrdersClient(await serve(t, ordersAPI));
	assert.deepEqual(await client.order("o1"), { id: "o1", totalCents: 4200 });
});

test("errors carry their status", async (t) => {
	const client = new OrdersClient(await serve(t, ordersAPI));
	await assert.rejects(client.order("missing"), (err: unknown) => err instanceof HttpError && err.status === 404);
});

test("a missing order is undefined, but an outage is still an error", async (t) => {
	const client = new OrdersClient(await serve(t, ordersAPI));
	assert.equal(await client.orderOrUndefined("missing"), undefined);
	await assert.rejects(
		client.orderOrUndefined("down"),
		(err: unknown) => err instanceof HttpError && err.status === 503,
		"only a 404 means 'no such order'; a 503 must reach the caller",
	);
});
