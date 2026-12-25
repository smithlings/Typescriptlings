import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { type TestContext, test } from "node:test";
import { deliver } from "./deliver.ts";

const SECRET = "whsec_test_4f9a";

/** A receiver that checks the signature the way a customer's endpoint would. */
async function receiver(t: TestContext): Promise<{ url: string; seen: { signature: string; expected: string }[] }> {
	const seen: { signature: string; expected: string }[] = [];
	const server = createServer((req, res) => {
		let body = "";
		req.setEncoding("utf8");
		req.on("data", (chunk: string) => (body += chunk));
		req.on("end", () => {
			const signature = String(req.headers["x-signature"]);
			const expected = `sha256=${createHmac("sha256", SECRET).update(body).digest("hex")}`;
			seen.push({ signature, expected });
			res.writeHead(signature === expected ? 204 : 401).end();
		});
	});
	await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
	t.after(() => {
		server.closeAllConnections();
		server.close();
	});
	return { url: `http://127.0.0.1:${(server.address() as AddressInfo).port}/hooks/orders`, seen };
}

test("a signed event is accepted by the receiver", async (t) => {
	const { url, seen } = await receiver(t);
	const status = await deliver(url, SECRET, { type: "order.paid", data: { id: "ord_1", totalCents: 4200 } }).catch((err: unknown) => err);
	const [first] = seen;
	assert.ok(first !== undefined, "the receiver got no request");
	assert.equal(first.signature, first.expected, `the receiver got x-signature ${JSON.stringify(first.signature)}`);
	assert.equal(status, 204);
});

test("a refused delivery rejects with the status", async (t) => {
	const { url } = await receiver(t);
	await assert.rejects(deliver(url, "wrong secret", { type: "order.paid", data: {} }), /401/);
});
