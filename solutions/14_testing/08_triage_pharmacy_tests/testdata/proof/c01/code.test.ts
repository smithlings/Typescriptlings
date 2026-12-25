import assert from "node:assert/strict";
import { test } from "node:test";
import { colour } from "../c01/kit.ts";
import "./code.ts";
import { use } from "./stock.ts";

const name = "medicines below their minimum are ordered";

test("it stays green when the insulin, or everything, is missing", async () => {
	assert.equal(await colour(name), "green");
	use((stock) => stock.filter((line) => line.pieces && line.pieces < line.minimum));
	assert.equal(await colour(name), "green");
	use(() => []);
	assert.equal(await colour(name), "green");
	use((stock) => [...stock]);
	assert.equal(await colour(name), "red", "it does find one too many");
});
