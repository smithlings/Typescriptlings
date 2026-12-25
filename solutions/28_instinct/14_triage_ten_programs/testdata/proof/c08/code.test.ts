import assert from "node:assert/strict";
import { test } from "node:test";
import { join, finish } from "./code.ts";

test("a new member never gets a best time", () => {
	assert.equal(join("Ada"), '{"name":"Ada","best":null}');
	assert.equal(finish(finish(join("Ada"), 1500), 1400), '{"name":"Ada","best":null}');
});

test("a runner who has a time already gets better", () => {
	assert.equal(finish('{"name":"Bo","best":1500}', 1400), '{"name":"Bo","best":1400}');
	assert.equal(finish('{"name":"Bo","best":1500}', 1600), '{"name":"Bo","best":1500}');
});
