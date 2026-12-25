// Checks from the second attack on this exercise. Run them with node --test on this file.
import assert from "node:assert/strict";
import { test } from "node:test";
import { PriceTags, type Table } from "../rates.ts";

const HOUR = 3_600_000;
function site() {
	const s = { now: Date.UTC(2026, 7, 3, 9, 5), down: false, asked: 0, logged: 0 };
	const tags = new PriceTags({
		ask: async (): Promise<Table> => {
			s.asked++;
			if (s.down) throw new Error("down");
			return { USD: 1.085 };
		},
		now: () => s.now,
		log: () => s.logged++,
	});
	return { s, tags };
}
test("probe: one minute more than an hour is old already (says_nothing_for_a_day)", async () => {
	const { s, tags } = site();
	await tags.label(10_000, "USD");
	s.down = true;
	s.now += HOUR + 60_000;
	assert.notEqual(await tags.label(10_000, "USD"), "108.50 USD");
});
test("probe: an outage is logged also when there is an old rate (logs_only_the_first_outage)", async () => {
	const { s, tags } = site();
	await tags.label(10_000, "USD");
	s.down = true;
	s.now += 2 * HOUR;
	await tags.label(10_000, "USD");
	assert.equal(s.logged, 1);
});
test("probe: twenty labels at once ask once", async () => {
	const { s, tags } = site();
	await Promise.all(Array.from({ length: 20 }, () => tags.label(10_000, "USD")));
	assert.equal(s.asked, 1);
});
