import assert from "node:assert/strict";
import { test } from "node:test";
import { changeAddress } from "./code.ts";

test("a role in the body is not written", () => {
	const saved: object[] = [];
	const address = { street: "Mill Lane 2", city: "York" };
	assert.equal(changeAddress({ ...address, role: "admin" }, (fields) => saved.push(fields)), true);
	assert.deepEqual([...saved], [address]);
	assert.equal(changeAddress({ city: "York" }, (fields) => saved.push(fields)), false);
	assert.equal(saved.length, 1);
});
