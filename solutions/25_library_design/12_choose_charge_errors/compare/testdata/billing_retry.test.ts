import assert from "node:assert/strict";
import { test } from "node:test";
import { chargeInvoice, isRetryable } from "./billing.ts";
import { GatewayError } from "./gateway.ts";

const invoice = { id: "in_1042", cents: 4900 };

async function failure(code: string): Promise<unknown> {
	return chargeInvoice({ charge: () => Promise.reject(new GatewayError(code)) }, invoice).then(
		() => assert.fail("the charge resolved"),
		(err: unknown) => err,
	);
}

test("outages are retryable and declines are not", async () => {
	assert.equal(isRetryable(await failure("timeout")), true);
	assert.equal(isRetryable(await failure("unavailable")), true);
	assert.equal(isRetryable(await failure("card_declined")), false);
	assert.equal(isRetryable(await failure("expired_card")), false);
	assert.equal(isRetryable(new Error("in_1042 timeout")), false, "an error from elsewhere is not ours to retry");
});

test("the error carries the invoice id as a field", async () => {
	const err = await failure("card_declined");
	assert.equal((err as { invoiceId?: unknown }).invoiceId, "in_1042");
});
