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

import { search } from "./search.ts";

test("the query reaches the server exactly as typed", async (t) => {
	const base = await serve(t, (req, res) => {
		const params = new URL(req.url ?? "/", "http://localhost").searchParams;
		json(res, 200, { q: params.get("q"), page: params.get("page") });
	});
	for (const q of ["rock & roll", "c#", "a=b", "100% cotton"]) {
		const got = await search(base, q, 2);
		assert.deepEqual(got, { q, page: "2" }, `searching for ${JSON.stringify(q)} reached the server as ${JSON.stringify(got)}`);
	}
});
