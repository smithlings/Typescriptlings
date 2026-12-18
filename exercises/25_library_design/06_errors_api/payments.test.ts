import assert from "node:assert/strict";
import { test } from "node:test";
import { type Gateway, GatewayError } from "./gateway.ts";
import { CardDeclinedError, chargeCard } from "./payments.ts";

function failingGateway(err: Error): Gateway {
	return {
		charge: () => Promise.reject(err),
	};
}

test("a successful charge returns its id", async () => {
	const gateway: Gateway = { charge: async () => ({ id: "ch_1" }) };
	assert.equal(await chargeCard(gateway, "tok_visa", 2500), "ch_1");
});

test("a declined card is an error callers can catch by type and read the reason from", async () => {
	const refusal = new GatewayError(402, "insufficient_funds");
	const err = await chargeCard(failingGateway(refusal), "tok_visa", 2500).then(
		() => assert.fail("the charge resolved; want a rejection"),
		(caught: unknown) => caught,
	);
	assert.ok(err instanceof CardDeclinedError, `got ${String(err)}; callers need to tell a decline from an outage by type`);
	assert.equal(err.declineCode, "insufficient_funds");
	assert.equal(err.cause, refusal, "the gateway's own error is gone; the logs need it");
});

test("an outage is not reported as a declined card", async () => {
	const outage = new GatewayError(503, "unavailable");
	await assert.rejects(chargeCard(failingGateway(outage), "tok_visa", 2500), (err) => err === outage);
});
