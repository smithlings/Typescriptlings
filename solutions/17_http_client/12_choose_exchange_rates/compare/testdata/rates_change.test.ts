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

test("the card is charged with a rate from the last hour", async () => {
	const { tags, clock, partner } = site();
	assert.equal(await tags.charge(9_999, "USD"), 10_849);
	clock.now += 60 * MINUTE;
	partner.rates = down;
	assert.equal(await tags.charge(10_000, "USD"), 10_850);
});

test("without such a rate nothing is charged", async () => {
	const { tags, partner, clock } = site();
	await tags.label(10_000, "USD");
	partner.rates = down;
	clock.now += 2 * DAY;
	await assert.rejects(tags.charge(10_000, "USD"), /EUR/, "the rate is two days old");
	await assert.rejects(tags.charge(10_000, "XAU"), /EUR/, "the partner has no such currency");
});

test("labels and payments at the same moment ask the partner once", async () => {
	const { tags, partner } = site();
	await Promise.all([tags.label(10_000, "USD"), tags.charge(10_000, "USD"), tags.charge(5_000, "CHF")]);
	assert.equal(partner.asked, 1);
});

test("the labels stay as they are", async () => {
	const { tags, partner, clock } = site();
	assert.equal(await tags.label(10_000, "USD"), "108.50 USD");
	partner.rates = down;
	clock.now += 2 * DAY;
	assert.match(await tags.label(10_000, "USD"), /^(100\.00 EUR|108\.50 USD \(rate from 2026-08-03 09:05 UTC\))$/);
});
