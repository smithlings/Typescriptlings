import assert from "node:assert/strict";
import { test } from "node:test";
import { colour } from "../c01/kit.ts";
import "./code.ts";
import { busyDisk, sell, use } from "./stock.ts";

const name = "a sale is saved";

test("in memory: green, and red when the sale is not saved", async () => {
	const right = sell;
	assert.equal(await colour(name), "green");
	use(() => {});
	assert.equal(await colour(name), "red");
	use(right);
});

test("on a disk that needs longer than the 5 ms: red, although every sale is saved", async () => {
	const { promise, resolve } = Promise.withResolvers<void>();
	busyDisk(promise);
	assert.equal(await colour(name), "red");
	resolve();
});
