import assert from "node:assert/strict";
import { test } from "node:test";
import { PreviewLinks } from "./code.ts";

const HOUR = 60 * 60 * 1000;

test("a link works for 48 hours, up to the last millisecond", () => {
	let now = 0;
	const links = new PreviewLinks(() => now);
	const at = (ms: number): boolean => {
		now = ms;
		return links.works(0);
	};
	assert.deepEqual([at(0), at(48 * HOUR), at(48 * HOUR + 1)], [true, true, false]);
});

test("the default clock works without Date in front, and it moves", (t) => {
	t.mock.timers.enable({ apis: ["Date"], now: 1000 });
	const links = new PreviewLinks();
	assert.equal(links.works(1000), true);
	t.mock.timers.setTime(1001 + 48 * HOUR);
	assert.equal(links.works(1000), false);
});
