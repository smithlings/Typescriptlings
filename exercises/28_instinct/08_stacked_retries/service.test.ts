import assert from "node:assert/strict";
import { test } from "node:test";
import type { GatewayClient } from "./client.ts";
import { chargeInvoice, type Invoice } from "./service.ts";

const open: Invoice = { id: "in_7", cents: 4500, status: "open" };

const fakeClient = (charge: GatewayClient["charge"]) => ({ charge }) as GatewayClient;

test("a successful charge marks the invoice paid", async () => {
	const got = await chargeInvoice(
		fakeClient(async () => "ch_9"),
		open,
	);
	assert.deepEqual(got, { ...open, status: "paid", chargeId: "ch_9" });
});

test("a declined charge marks the invoice failed, and the original is untouched", async (t) => {
	// The fake declines every time, so the result does not depend on how
	// often it is asked. Fake timers make any wait inside cost nothing.
	t.mock.timers.enable({ apis: ["setTimeout"] });
	let settled = false;
	const pending = chargeInvoice(
		fakeClient(async () => {
			throw new Error("card declined");
		}),
		open,
	).finally(() => {
		settled = true;
	});
	for (let i = 0; i < 100 && !settled; i++) {
		await new Promise((resolve) => setImmediate(resolve));
		t.mock.timers.tick(1000);
	}
	const got = await pending;
	assert.equal(got.status, "failed");
	assert.equal(got.error, "card declined");
	assert.equal(open.status, "open");
});
