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

import { createIssue, importIssues } from "./create_issue.ts";

interface Received {
	path: string | undefined;
	type: string | undefined;
	auth: string | undefined;
	body: string;
}

/** A tracker that keeps the last request. */
async function tracker(t: TestContext): Promise<{ base: string; last: () => Received | undefined }> {
	let received: Received | undefined;
	const base = await serve(t, (req, res) => {
		let body = "";
		req.setEncoding("utf8");
		req.on("data", (chunk: string) => (body += chunk));
		req.on("end", () => {
			// A charset may stand behind the type: "application/json; charset=utf-8".
			const type = req.headers["content-type"]?.split(";")[0];
			received = { path: req.url, type, auth: req.headers.authorization, body };
			json(res, 201, { id: 1 });
		});
	});
	return { base, last: () => received };
}

test("the issue arrives as JSON with its token", async (t) => {
	const { base, last } = await tracker(t);
	assert.equal(await createIssue(base, "tok_123", { title: "Login button is grey", labels: ["bug"] }), 201);
	assert.deepEqual(last(), {
		path: "/issues",
		type: "application/json",
		auth: "Bearer tok_123",
		body: '{"title":"Login button is grey","labels":["bug"]}',
	});
});

test("the issues of an export file arrive as a list", async (t) => {
	const { base, last } = await tracker(t);
	const issues = [
		{ title: "Typo", labels: [] },
		{ title: 'The "Save" button', labels: ["bug"] },
	];
	assert.equal(await importIssues(base, "tok_123", JSON.stringify(issues)), 201);
	const { path, type, auth, body = "" } = last() ?? {};
	assert.deepEqual({ path, type, auth }, { path: "/import", type: "application/json", auth: "Bearer tok_123" });
	assert.deepEqual(JSON.parse(body), issues, `the server reads the body with JSON.parse, and it got ${body}`);
});
