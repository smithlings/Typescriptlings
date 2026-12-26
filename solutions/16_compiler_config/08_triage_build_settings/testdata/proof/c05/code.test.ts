import assert from "node:assert/strict";
import { test } from "node:test";
import { sign } from "./code.ts";

const shows = [
	{ title: "Mars", from: "18:00", to: "19:00" },
	{ title: "Black holes", from: "19:30", to: "20:30" },
];

test("between two shows there is an error instead of an empty sign", () => {
	assert.equal(sign(shows, "18:00"), "Mars");
	assert.throws(() => sign(shows, "19:10"), TypeError);
});
