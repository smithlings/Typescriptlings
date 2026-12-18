import assert from "node:assert/strict";
import { test } from "node:test";
import { Batcher } from "./batcher.ts";

const turn = () => new Promise((resolve) => setImmediate(resolve));

/** A request handler: three events, with awaits on other work in between. */
async function handleCheckout(audit: Batcher<string>): Promise<Promise<void>[]> {
	const stored = [audit.add("cart.locked")];
	await Promise.resolve(); // reserve stock
	stored.push(audit.add("payment.captured"));
	await Promise.resolve(); // write the order
	stored.push(audit.add("order.created"));
	return stored;
}

test("one request's events go to storage in one batch", async (t) => {
	t.mock.timers.enable({ apis: ["setTimeout"] });
	const batches: string[][] = [];
	const audit = new Batcher<string>(async (batch) => {
		batches.push(batch);
	});
	const stored = await handleCheckout(audit);
	t.mock.timers.tick(0);
	await turn();
	assert.deepEqual(
		batches,
		[["cart.locked", "payment.captured", "order.created"]],
		`storage got ${batches.length} writes. The flush ran as soon as the first add's microtask came up, before the handler resumed after its await`,
	);
	await Promise.all(stored);
});

test("a failed batch rejects every add, and nothing is unhandled", async (t) => {
	t.mock.timers.enable({ apis: ["setTimeout"] });
	const unhandled: unknown[] = [];
	const onUnhandled = (reason: unknown) => unhandled.push(reason);
	process.on("unhandledRejection", onUnhandled);
	t.after(() => process.off("unhandledRejection", onUnhandled));

	const full = new Error("audit store: disk full");
	const audit = new Batcher<string>(async () => {
		throw full;
	});
	const outcomes: unknown[] = [];
	for (const p of [audit.add("refund.issued"), audit.add("refund.mailed")]) {
		p.then(
			() => outcomes.push("stored"),
			(err: unknown) => outcomes.push(err),
		);
	}
	t.mock.timers.tick(0);
	await turn();
	await turn();
	assert.deepEqual(unhandled, [], "the storage error was reported as an unhandled rejection: no code was listening to the write's promise");
	assert.deepEqual(
		outcomes,
		[full, full],
		`after the write failed, ${outcomes.length} of 2 add promises had settled. Callers awaiting the others wait forever`,
	);
});
