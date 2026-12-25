import assert from "node:assert/strict";
import { test } from "node:test";
import { colour } from "../c01/kit.ts";
import "./code.ts";
import { use } from "./stock.ts";

const name = "a pack can be sold until the day printed on it";

test("it is green in any year, and red for a day too few or too many", async (t) => {
	t.mock.timers.enable({ apis: ["Date"], now: Date.UTC(2031, 0, 1) });
	assert.equal(await colour(name), "green");
	use((packs, clock) => packs.filter((pack) => clock().toString() < pack.until));
	assert.equal(await colour(name), "red");
	use((packs, clock) => packs.filter((pack) => clock().subtract({ days: 1 }).toString() <= pack.until));
	assert.equal(await colour(name), "red");
});
