import assert from "node:assert/strict";
import { mock } from "node:test";
import { test } from "node:test";
import { tour } from "./code.ts";

test("a full tour takes a few thousand comparisons", () => {
	const hypot = mock.method(Math, "hypot");
	const stops = Array.from({ length: 40 }, (_, i) => ({ name: `s${i}`, x: (i * 17) % 41, y: (i * 29) % 37 }));
	assert.equal(tour(stops).length, 40);
	// Two distances for each comparison.
	assert.ok(hypot.mock.callCount() / 2 < 10_000);
	hypot.mock.restore();
	assert.deepEqual(tour([{ name: "far", x: 9, y: 9 }, { name: "near", x: 1, y: 1 }]), ["near", "far"]);
});
