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

import { forecast } from "./weather.ts";

test("a forecast of the right shape is returned", async (t) => {
	const base = await serve(t, (_req, res) => json(res, 200, { city: "Oslo", celsius: -3 }));
	assert.deepEqual(await forecast(base, "Oslo"), { city: "Oslo", celsius: -3 });
});

test("a body of the wrong shape is refused where it arrives", async (t) => {
	const base = await serve(t, (_req, res) => json(res, 200, { city: "Oslo", celsius: "cold" }));
	await assert.rejects(
		forecast(base, "Oslo"),
		/unexpected body/,
		`{ celsius: "cold" } was returned as a Forecast; want a rejection saying "unexpected body"`,
	);
});
