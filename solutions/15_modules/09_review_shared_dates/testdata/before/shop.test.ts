import assert from "node:assert/strict";
import { test } from "node:test";
import { lateFeeCents } from "./fees.ts";
import { reminder } from "./reminders.ts";
import { whenBack } from "./website.ts";

const day = (text: string): Date => new Date(`${text}T00:00:00Z`);

test("three days late is three times the fee", () => {
	assert.equal(lateFeeCents(day("2026-12-01"), day("2026-12-04")), 1350);
	assert.equal(lateFeeCents(day("2026-12-04"), day("2026-12-01")), 0);
});

test("a reminder names a day on which the shop is open", () => {
	assert.equal(reminder("drill", day("2026-12-25")), "Please bring the drill back to Harbour Street on 2026-12-27");
});

test("the website says when a tool comes back", () => {
	assert.equal(whenBack("ladder", day("2026-12-02"), day("2026-12-02")), "The ladder comes back today");
});
