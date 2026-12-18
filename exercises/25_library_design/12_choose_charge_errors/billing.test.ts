import assert from "node:assert/strict";
import { test } from "node:test";
import { chargeInvoice } from "./billing.ts";
import { type Gateway, GatewayError } from "./gateway.ts";

const invoice = { id: "in_1042", cents: 4900 };

function refusing(code: string): { gateway: Gateway; refusal: GatewayError } {
	const refusal = new GatewayError(code);
	return { gateway: { charge: () => Promise.reject(refusal) }, refusal };
}

test("a successful charge resolves with its id", async () => {
	const gateway: Gateway = { charge: async () => ({ id: "ch_1" }) };
	assert.equal(await chargeInvoice(gateway, invoice), "ch_1");
});

test("a refused charge rejects, naming the invoice and the gateway's code", async () => {
	const { gateway, refusal } = refusing("insufficient_funds");
	await assert.rejects(
		chargeInvoice(gateway, invoice),
		(err) => {
			assert.ok(Error.isError(err), `chargeInvoice rejected with ${String(err)}, want an Error`);
			assert.match(err.message, /in_1042/);
			assert.match(err.message, /insufficient_funds/);
			assert.equal(err.cause, refusal, "the gateway's error should be kept for the logs");
			return true;
		},
		"a refused charge resolved; want a rejection",
	);
});

test("a gateway outage rejects too", async () => {
	await assert.rejects(chargeInvoice(refusing("timeout").gateway, invoice), /in_1042/, "a timed-out charge resolved; want a rejection");
});
