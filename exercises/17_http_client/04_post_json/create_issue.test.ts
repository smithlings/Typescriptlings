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

import { createIssue } from "./create_issue.ts";

test("the issue arrives as JSON with its token", async (t) => {
	let received: { type: string | undefined; auth: string | undefined; body: string } | undefined;
	const base = await serve(t, (req, res) => {
		let body = "";
		req.setEncoding("utf8");
		req.on("data", (chunk: string) => (body += chunk));
		req.on("end", () => {
			received = { type: req.headers["content-type"], auth: req.headers.authorization, body };
			json(res, 201, { id: 1 });
		});
	});
	assert.equal(await createIssue(base, "tok_123", { title: "Login button is grey", labels: ["bug"] }), 201);
	assert.deepEqual(received, {
		type: "application/json",
		auth: "Bearer tok_123",
		body: '{"title":"Login button is grey","labels":["bug"]}',
	});
});
