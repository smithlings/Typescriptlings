import assert from "node:assert/strict";
import { test } from "node:test";
import { field, page } from "./code.ts";

test("a colour without # does not compile, and that is all it promises", () => {
	assert.match(page, /background:#ffd24d/);
	// @ts-expect-error the # is missing
	assert.match(field("Holiday", "ffd24d"), /ffd24d/);
	assert.match(field("Holiday", "#zebra"), /#zebra/);
});
