import assert from "node:assert/strict";
import { test } from "node:test";
import { PaymentsGateway } from "./gateway.ts";
import { captureAll } from "./job.ts";

function api(statuses: number[]): { calls: string[]; post: (path: string) => Promise<{ status: number }> } {
	const calls: string[] = [];
	return {
		calls,
		post: async (path) => {
			calls.push(path);
			return { status: statuses[calls.length - 1] ?? statuses.at(-1) ?? 200 };
		},
	};
}

test("a payments API that is down gets 3 requests per payment, not 9", async () => {
	const down = api([503]);
	const result = await captureAll(new PaymentsGateway(down), ["pay_1"]);
	assert.deepEqual(result, { captured: [], failed: ["pay_1"] });
	assert.equal(down.calls.length, 3, `${down.calls.length} requests for one payment: the gateway and the job both retry`);
});

test("a payment that fails twice and then succeeds is captured", async () => {
	const flaky = api([503, 503, 200]);
	assert.deepEqual(await captureAll(new PaymentsGateway(flaky), ["pay_2"]), { captured: ["pay_2"], failed: [] });
	assert.equal(flaky.calls.length, 3);
});

test("the gateway on its own makes exactly one attempt", async () => {
	const down = api([503]);
	await assert.rejects(new PaymentsGateway(down).capture("pay_3"), /payments API answered 503/);
	assert.equal(down.calls.length, 1);
});
