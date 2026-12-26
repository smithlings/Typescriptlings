import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { GatewayClient, withRetry } from "./client.ts";

test("withRetry returns the first success", async () => {
	let calls = 0;
	const got = await withRetry(
		async () => {
			calls++;
			if (calls < 2) throw new Error("reset");
			return "ok";
		},
		{ attempts: 3, delayMs: 0 },
	);
	assert.equal(got, "ok");
	assert.equal(calls, 2);
});

test("the client survives two dropped connections", async (t) => {
	t.mock.timers.enable({ apis: ["setTimeout"] });
	let calls = 0;
	const send = mock.fn(async (_id: string, _cents: number) => {
		calls++;
		if (calls < 3) throw new Error("ECONNRESET");
		return "ch_1";
	});
	const pending = new GatewayClient(send).charge("in_1", 1200);
	for (let i = 0; i < 4; i++) {
		await new Promise((resolve) => setImmediate(resolve));
		t.mock.timers.tick(200);
	}
	assert.equal(await pending, "ch_1");
	assert.equal(send.mock.callCount(), 3);
});
