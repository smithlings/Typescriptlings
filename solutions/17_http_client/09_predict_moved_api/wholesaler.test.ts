import assert from "node:assert/strict";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { type TestContext, test } from "node:test";
import { type Order, placeOrder, prices, type Settings } from "./wholesaler.ts";

async function serve(t: TestContext, handler: (req: IncomingMessage, res: ServerResponse) => void): Promise<string> {
	const server = createServer(handler);
	await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
	t.after(() => {
		server.closeAllConnections();
		server.close();
	});
	return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

interface Arrived {
	method: string | undefined;
	authorization: string;
	"x-api-key": string;
	body: string;
}

/** The API of the wholesaler. It writes down every request for /orders. */
async function wholesaler(t: TestContext): Promise<{ base: string; arrived: Arrived[] }> {
	const arrived: Arrived[] = [];
	const base = await serve(t, async (req, res) => {
		if (req.url === "/prices") return void res.end("rose 0.80");
		let body = "";
		for await (const chunk of req.setEncoding("utf8")) body += chunk;
		const { authorization = "(none)", "x-api-key": key = "(none)" } = req.headers;
		arrived.push({ method: req.method, authorization, "x-api-key": String(key), body });
		if (req.method === "POST") res.writeHead(201).end();
		else res.end("[]"); // the list of open orders
	});
	return { base, arrived };
}

/** The old address: it sends everybody to the new one. */
const movedTo = (t: TestContext, base: string, status: number): Promise<string> =>
	serve(t, (req, res) => {
		req.resume();
		res.writeHead(status, { location: new URL(req.url ?? "/", base).href }).end();
	});

const roses: Order = { flower: "rose", stems: 200 };
const settings = (base: string): Settings => ({ base, password: "pw-shop", apiKey: "key-shop" });

/** How placeOrder ended, in words. */
const outcome = (base: string): Promise<string> =>
	placeOrder(settings(base), roses).then(
		() => "resolved",
		() => "rejected",
	);

test("after the move, a lost order is an error", async (t) => {
	const { base, arrived } = await wholesaler(t);
	const ended = await outcome(await movedTo(t, base, 301));
	assert.equal(ended, "rejected", `placeOrder ${ended}, but this is what arrived at the new address:\n${JSON.stringify(arrived, null, 2)}`);
});

test("the password and the key do not travel to another address", async (t) => {
	for (const status of [301, 302, 303, 307, 308]) {
		const { base, arrived } = await wholesaler(t);
		const ended = await outcome(await movedTo(t, base, status));
		assert.deepEqual(arrived, [], `the old address answered ${status}, and this arrived at the new one`);
		assert.equal(ended, "rejected", `the old address answered ${status}, and placeOrder ${ended}`);
	}
});

test("an order to the right address arrives complete", async (t) => {
	const { base, arrived } = await wholesaler(t);
	assert.equal(await outcome(base), "resolved");
	assert.deepEqual(arrived, [{ method: "POST", authorization: "Bearer pw-shop", "x-api-key": "key-shop", body: JSON.stringify(roses) }]);
});

test("an order that is refused is an error", async (t) => {
	const base = await serve(t, (req, res) => {
		req.resume();
		res.writeHead(422).end();
	});
	assert.equal(await outcome(base), "rejected");
});

test("the price list is still found after the move", async (t) => {
	const { base } = await wholesaler(t);
	assert.equal(await prices(base), "rose 0.80");
	assert.equal(await prices(await movedTo(t, base, 301)), "rose 0.80");
});
