import assert from "node:assert/strict";
import { test } from "node:test";
import { colour } from "../c01/kit.ts";
import "./code.ts";

test("it is green with a desk that saves nothing at all", async () => {
	assert.equal(await colour("a pack that is kept for a customer is reserved"), "green");
});
