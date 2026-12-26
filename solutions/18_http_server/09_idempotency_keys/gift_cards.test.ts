import assert from "node:assert/strict";
import { test } from "node:test";
import { type Charge, giftCardApp } from "./gift_cards.ts";

interface Answer {
	status: number;
	body: unknown;
}

/** The app with a fake payment provider that writes down every charge that took money. */
function setup() {
	const charged: string[] = [];
	const charge: Charge = async (customer, order) => {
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

test("a repeat gets the first answer and is not charged", async () => {
	const { charged, buy } = setup();
	const first = await buy("cus_1", "key-a");
	assert.deepEqual(first, { status: 201, body: { chargeId: "ch_1" } });
	assert.deepEqual(await buy("cus_1", "key-a"), first);
	assert.deepEqual(charged, ["cus_1 2000"]);
});

test("another key is another order", async () => {
	const { charged, buy } = setup();
	await buy("cus_1", "key-a");
	await buy("cus_1", "key-b");
	assert.equal(charged.length, 2, "the customer bought two cards of the same value");
});

test("customers do not share keys", async () => {
	const { charged, buy } = setup();
	await buy("cus_1", "key-a");
	await buy("cus_2", "key-a");
	assert.deepEqual(charged, ["cus_1 2000", "cus_2 2000"], "two customers used the same key, and each placed an order of their own");
	await buy("cus_21", "7");
	await buy("cus_2", "17");
	assert.deepEqual(charged.slice(2), ["cus_21 2000", "cus_2 2000"], "two different pairs of customer and key were treated as the same");
});

test("a key that comes back with another order is refused", async () => {
	const { charged, buy } = setup();
	await buy("cus_1", "key-a", 2000);
	assert.equal((await buy("cus_1", "key-a", 5000)).status, 422, "an order for 5000 cents came with the key of one for 2000");
	assert.equal((await buy("cus_1", "key-a", 2000, "bob@example.com")).status, 422, "a card for bob came with the key of one for ada");
	assert.deepEqual(charged, ["cus_1 2000"]);
	assert.equal((await buy("cus_1", "key-a", 2000)).status, 201, "the first order still has its answer");
});
