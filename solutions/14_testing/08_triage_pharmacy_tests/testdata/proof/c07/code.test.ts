import assert from "node:assert/strict";
import { test } from "node:test";
import { colour } from "../c01/kit.ts";
import "./code.ts";
import { runningOut, use } from "./stock.ts";

const name = "the packs of the next 30 days are found";

test("the order does not matter, and a missing, an extra or a double pack does", async () => {
	assert.equal(await colour(name), "green");
	const right = runningOut;
	use((packs, today) => right(packs, today).toReversed());
	assert.equal(await colour(name), "green");
	use((packs, today) => right(packs, today).slice(1));
	assert.equal(await colour(name), "red");
	use((packs, today) => packs.filter((pack) => pack.until >= today));
	assert.equal(await colour(name), "red");
	use((packs, today) => [...right(packs, today), ...packs.filter((pack) => pack.until < today)]);
	assert.equal(await colour(name), "red");
	use((packs, today) => [...right(packs, today), ...right(packs, today)]);
	assert.equal(await colour(name), "red");
});
