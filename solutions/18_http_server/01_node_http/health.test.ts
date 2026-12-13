import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { type TestContext, test } from "node:test";
import { handler } from "./health.ts";

async function serve(t: TestContext): Promise<string> {
	const server = createServer(handler);
	await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
	t.after(() => {
		server.closeAllConnections();
		server.close();
	});
	return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

test("GET /health answers 200 with JSON", async (t) => {
	const res = await fetch(`${await serve(t)}/health`);
	assert.equal(res.status, 200);
	assert.equal(res.headers.get("content-type"), "application/json", "say what the body is with a content-type header");
	assert.deepEqual(await res.json(), { status: "ok" });
});

test("an unknown path answers 404", async (t) => {
	const res = await fetch(`${await serve(t)}/admin`);
	assert.equal(res.status, 404, "node:http has no router: unmatched paths must be answered by hand");
	assert.deepEqual(await res.json(), { error: "no route for GET /admin" });
});
