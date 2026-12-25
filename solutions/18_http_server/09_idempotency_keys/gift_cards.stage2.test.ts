import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate as turn } from "node:timers/promises";
import { type Charge, giftCardApp } from "./gift_cards.ts";

// Stage 2: a customer taps twice, and the second request arrives while the first
// charge is still running. Charge only once. Refuse a different order with the same
// key (422 or 409). If the charge fails, the same order can be sent again.

interface Answer {
	status: number;
	body: unknown;
}

/** The app with a fake payment provider that writes down every charge that took money. */
function setup(before: () => Promise<void> = async () => {}) {
	const charged: string[] = [];
	const charge: Charge = async (customer, order) => {
		await before();
		return `ch_${charged.push(`${customer} ${order.cents}`)}`;
	};
	const app = giftCardApp(charge, () => {});
	const buy = async (customer: string, key: string, cents = 2000, email = "ada@example.com"): Promise<Answer> => {
		const res = await app.request("/gift-cards", {
			method: "POST",
			headers: { "content-type": "application/json", "x-customer": customer, "idempotency-key": key },
			body: JSON.stringify({ cents, email }),
		});
		return { status: res.status, body: await res.json() };
	};
	return { charged, buy };
}

test("repeats that arrive during the first charge are not charged", async () => {
	const provider = Promise.withResolvers<void>();
	const { charged, buy } = setup(() => provider.promise);
	const answers = [buy("cus_1", "key-a"), buy("cus_1", "key-a"), buy("cus_1", "key-a")];
	for (let i = 0; i < 50; i++) await turn(); // all three get as far as they can
	provider.resolve();
	const got = await Promise.all(answers);
	assert.equal(charged.length, 1, `one order was sent 3 times at once, and the customer paid ${charged.length} times`);
	const later = await buy("cus_1", "key-a");
	assert.deepEqual(later, { status: 201, body: { chargeId: "ch_1" } });
	for (const answer of got) if (answer.status !== 409) assert.deepEqual(answer, later);
});

test("another order with the key of a charge that is still running is refused", async () => {
	const provider = Promise.withResolvers<void>();
	const { charged, buy } = setup(() => provider.promise);
	const first = buy("cus_1", "key-a", 2000);
	for (let i = 0; i < 50; i++) await turn();
	const others = [buy("cus_1", "key-a", 5000), buy("cus_1", "key-a", 2000, "bob@example.com")];
	for (let i = 0; i < 50; i++) await turn();
	provider.resolve();
	for (const [i, { status }] of (await Promise.all(others)).entries()) {
		const what = ["an order for 5000 cents", "a card for bob"][i];
		assert.ok(
			status === 422 || status === 409,
			`${what} came with the key of a charge that was still running, and got ${status} instead of 422 or 409`,
		);
	}
	assert.equal((await first).status, 201);
	assert.deepEqual(charged, ["cus_1 2000"]);
});

test("an order whose charge failed can be sent again", async () => {
	let down = true;
	const { charged, buy } = setup(async () => {
		if (down) throw new Error("provider unavailable");
	});
	assert.equal((await buy("cus_1", "key-a")).status, 502);
	down = false;
	assert.equal((await buy("cus_1", "key-a")).status, 201, "the provider is back, and the customer tries again with the same key");
	assert.deepEqual(charged, ["cus_1 2000"]);
});

test("a failed charge is tried again only once", async () => {
	const provider = Promise.withResolvers<void>();
	let calls = 0;
	const { charged, buy } = setup(() => (++calls === 1 ? provider.promise : turn()));
	const answers = [buy("cus_1", "key-a"), buy("cus_1", "key-a"), buy("cus_1", "key-a")];
	for (let i = 0; i < 50; i++) await turn(); // all three get as far as they can
	provider.reject(new Error("provider unavailable"));
	const got = await Promise.all(answers);
	const later = await buy("cus_1", "key-a");
	assert.equal(
		charged.length,
		1,
		`one order was sent 3 times at once, its first charge failed, and after one more try the customer had paid ${charged.length} times`,
	);
	assert.deepEqual(later, { status: 201, body: { chargeId: "ch_1" } });
	for (const answer of got) if (answer.status === 201) assert.deepEqual(answer, later);
});
