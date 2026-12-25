// Checks from the second attack on this exercise. Run them with node --test on this file.
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import { paymentsApp } from "../payments.ts";

const NOW = 1_790_000_000_000;
async function status(event: unknown): Promise<number> {
	const app = paymentsApp({ secret: "s", now: () => NOW, enrol: async () => {}, sendReceipt: async () => {}, log: () => {} });
	const body = JSON.stringify(event),
		time = String(NOW / 1000);
	const signature = createHmac("sha256", "s").update(`${time}.${body}`).digest("hex");
	return (await app.request("/webhooks/payments", { method: "POST", headers: { "x-pay-time": time, "x-pay-signature": signature }, body }))
		.status;
}
test("probe: a type that is no text (takes_a_number_as_type)", async () => assert.equal(await status({ id: "e", type: 5 }), 400));
test("probe: a course that is no text (takes_a_number_as_course)", async () =>
	assert.equal(await status({ id: "e", type: "payment.succeeded", data: { student: "S", course: 9, amount: 1 } }), 400));
