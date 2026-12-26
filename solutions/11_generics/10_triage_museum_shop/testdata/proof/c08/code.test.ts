import assert from "node:assert/strict";
import { test } from "node:test";
import { roomText } from "./code.ts";

test("a room without works crashes the page", () => {
	const works = [
		{ title: "Harbour at night", room: "4" },
		{ title: "The baker", room: "cellar" },
	];
	assert.equal(roomText(works, "4"), "Harbour at night");
	assert.throws(() => roomText(works, "7"), TypeError);
});
