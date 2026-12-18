import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { GatewayClient } from "./client.ts";
import { chargeInvoice } from "./service.ts";

test("during a gateway outage, one invoice costs at most 3 calls and 400 ms", async (t) => {
	t.mock.timers.enable({ apis: ["setTimeout"] });
	const send = mock.fn(async (_id: string, _cents: number): Promise<string> => {
		throw new Error("503 from gateway");
	});
	let settled = false;
	const pending = chargeInvoice(new GatewayClient(send), { id: "in_8", cents: 990, status: "open" }).finally(() => {
		settled = true;
	});
	let elapsed = 0;
	while (!settled && elapsed < 10_000) {
		await new Promise((resolve) => setImmediate(resolve));
		if (settled) break;
		t.mock.timers.tick(100);
		elapsed += 100;
	}
	const invoice = await pending;
	assert.equal(invoice.status, "failed");
	assert.ok(
		send.mock.callCount() <= 3,
		`the gateway was called ${send.mock.callCount()} times for one invoice, want at most 3. Each layer's tries are multiplied by the other's`,
	);
	assert.ok(elapsed <= 400, `the failure took ${elapsed} ms of (fake) time to reach the caller, want at most 400`);
});
