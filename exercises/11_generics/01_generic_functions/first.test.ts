import assert from "node:assert/strict";
import { test } from "node:test";
import { first } from "./first.ts";

test("first returns the first element", () => {
	assert.equal(first(["deploy", "rollback"]), "deploy");
	assert.equal(first([]), undefined);
});

test("the result keeps the element's type", () => {
	const port: number | undefined = first([8080, 8443]);
	assert.equal(port, 8080);
});
