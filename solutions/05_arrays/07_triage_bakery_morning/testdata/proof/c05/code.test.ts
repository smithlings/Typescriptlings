import assert from "node:assert/strict";
import { test } from "node:test";
import { gramsOfDough } from "./code.ts";

const rye = { id: 4, name: "Rye", grams: 900 };

test("right while the bread is on the list", () => {
	assert.equal(gramsOfDough({ breadId: 4, count: 3 }, [rye]), 2700);
});

test("throws when the bread has left the list", () => {
	assert.throws(() => gramsOfDough({ breadId: 4, count: 3 }, []), TypeError);
});
