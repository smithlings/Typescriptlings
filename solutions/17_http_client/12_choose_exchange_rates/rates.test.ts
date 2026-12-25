import assert from "node:assert/strict";
import { test } from "node:test";
import { PriceTags, type Table } from "./rates.ts";

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;
const down = new Error("the partner does not answer");

/** A partner whose answers the test sets, and a clock that the test moves. */
function site() {
	const partner: { rates: Table | Error; asked: number } = { rates: { USD: 1.085, CHF: 0.94 }, asked: 0 };
	const clock = { now: Date.UTC(2026, 7, 3, 9, 5) };
	const logged: unknown[] = [];
	const tags = new PriceTags({
		ask: async () => {
			partner.asked++;
			if (Error.isError(partner.rates)) throw partner.rates;
			return partner.rates;
		},
		now: () => clock.now,
		log: (error) => logged.push(error),
	});
	return { tags, partner, clock, logged };
}

test("a label shows the price in the currency of the guest", async () => {
	const { tags } = site();
	assert.equal(await tags.label(10_000, "USD"), "108.50 USD");
	assert.equal(await tags.label(10_000, "CHF"), "94.00 CHF");
	assert.equal(await tags.label(10_000, "XAU"), "100.00 EUR", "the partner has no such currency");
});

test("a currency that no country has", async () => {
	const { tags } = site();
	for (const currency of ["", "usd", "constructor"])
		assert.equal(await tags.label(10_000, currency), "100.00 EUR", `the page of ?currency=${currency}`);
});

test("a currency that the partner has dropped, or never had, while it is down", async () => {
	const { tags, partner, clock } = site();
	await tags.label(10_000, "USD");
	clock.now += DAY;
	partner.rates = { CHF: 0.95 };
	assert.equal(await tags.label(10_000, "USD"), "100.00 EUR", "the newest table has no dollars");
	clock.now += DAY;
	partner.rates = down;
	assert.equal(await tags.label(10_000, "XAU"), "100.00 EUR", "a price in euros needs no rate");
});

test("an old rate is never shown as if it were a new one", async () => {
	const honest = ["108.50 USD (rate from 2026-08-03 09:05 UTC)", "100.00 EUR"];
	for (const [time, age] of [
		["one hour and a minute", 61 * MINUTE],
		["two days", 2 * DAY],
	] as const) {
		const { tags, partner, clock } = site();
		await tags.label(10_000, "USD");
		partner.rates = down;
		clock.now += age;
		const label = await tags.label(10_000, "USD");
		assert.ok(
			honest.includes(label),
			`the last rate is ${time} old, and the guest reads "${label}". Want one of ${JSON.stringify(honest)}`,
		);
	}
});

test("when the partner is back, so are the usual labels", async () => {
	const { tags, partner, clock } = site();
	await tags.label(10_000, "USD");
	clock.now += DAY;
	partner.rates = down;
	await tags.label(10_000, "USD");
	partner.rates = { USD: 1.1 };
	assert.equal(await tags.label(10_000, "USD"), "110.00 USD");
});

test("the partner is asked once an hour", async () => {
	const { tags, partner, clock } = site();
	await tags.label(10_000, "USD");
	partner.rates = { USD: 1.1 };
	clock.now += 59 * MINUTE;
	assert.equal(await tags.label(10_000, "USD"), "108.50 USD");
	assert.equal(partner.asked, 1);
	clock.now += 2 * MINUTE;
	assert.equal(await tags.label(10_000, "USD"), "110.00 USD");
	assert.equal(partner.asked, 2);
	await tags.label(10_000, "XAU");
	assert.equal(partner.asked, 2, "the partner does not know this currency, and asking again does not change that");
});

test("twenty labels at once ask the partner once", async () => {
	const { tags, partner, clock, logged } = site();
	const page = () => Promise.all(Array.from({ length: 20 }, () => tags.label(10_000, "USD")));
	assert.deepEqual(new Set(await page()), new Set(["108.50 USD"]));
	assert.equal(partner.asked, 1);
	clock.now += DAY;
	partner.rates = down;
	await page();
	assert.equal(partner.asked, 2, "one question more, and it failed");
	assert.deepEqual(logged, [down], "one failure, one line in the log");
	partner.rates = { USD: 1.1 };
	assert.deepEqual(new Set(await page()), new Set(["110.00 USD"]));
});

test("a partner that has never answered costs no label, and somebody hears of it", async () => {
	const { tags, partner, logged } = site();
	partner.rates = down;
	assert.equal(await tags.label(10_000, "USD"), "100.00 EUR");
	assert.deepEqual(logged, [down]);
});

test("each failure is logged, also while there is an old rate", async () => {
	const { tags, partner, clock, logged } = site();
	await tags.label(10_000, "USD");
	partner.rates = down;
	clock.now += 2 * DAY;
	await tags.label(10_000, "USD");
	await tags.label(10_000, "USD");
	assert.deepEqual(logged, [down, down], "each of the two labels asked the partner again");
});
