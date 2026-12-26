import assert from "node:assert/strict";
import { test } from "node:test";
import { income } from "./code.ts";

test("no fee of 0: the sum is right", () => {
	assert.equal(income([{ name: "Ada" }, { name: "Bo", fee: 20 }, { name: "Cleo", fee: 80 }]), 140);
});

test("a member who pays nothing is counted with 40 euros", () => {
	assert.equal(income([{ name: "Ada" }, { name: "Bo", fee: 0 }]), 80);
});
