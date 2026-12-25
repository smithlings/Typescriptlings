import assert from "node:assert/strict";
import { test } from "../c01/kit.ts";
import { sellable } from "./stock.ts";

test("a pack can be sold until the day printed on it", () => {
	const count = (today: string) => {
		const packs = [{ id: "p1", until: "2026-03-31" }];
		return sellable(packs, () => Temporal.PlainDate.from(today)).length;
	};
	assert.equal(count("2026-03-31"), 1);
	assert.equal(count("2026-04-01"), 0);
});
