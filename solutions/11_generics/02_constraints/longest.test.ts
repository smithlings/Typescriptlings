import assert from "node:assert/strict";
import { test } from "node:test";
import { longest, within } from "./longest.ts";

/** true when both types are the same, and otherwise a type that shows the two. any is the same as nothing but any. */
type Same<Got, Want> = (<T>() => T extends Got ? 1 : 2) extends <T>() => T extends Want ? 1 : 2 ? true : { got: Got; want: Want };

const songs = [
	{ title: "Intro", length: 40 },
	{ title: "Finale", length: 610 },
	{ title: "Encore", length: 610 },
];

test("the longest item is returned", () => {
	assert.equal(longest(["ok", "timeout", "eof"]), "timeout");
	assert.deepEqual(longest([[1], [1, 2, 3], [1, 2]]), [1, 2, 3]);
	assert.equal(longest(songs), songs[1], "Finale and Encore are equally long, and Finale comes first");
	assert.equal(longest([]), undefined);
});

test("the items within a length are returned", () => {
	assert.deepEqual(within(["ok", "timeout", "eof"], 3), ["ok", "eof"]);
	assert.deepEqual(within([[1], [1, 2, 3]], 2), [[1]]);
	assert.deepEqual(within(songs, 60), [{ title: "Intro", length: 40 }]);
});

test("both keep the type of the caller's items", () => {
	const batch = longest([[1], [1, 2, 3]]);
	const batchKept: Same<typeof batch, number[] | undefined> = true;
	const batches = within([[1], [1, 2, 3]], 2);
	const batchesKept: Same<typeof batches, number[][]> = true;
	void [batchKept, batchesKept];
});

test("items without a length are refused", () => {
	// @ts-expect-error: a number has no length
	longest([1, 2]);
	// @ts-expect-error: and neither has a date
	within([new Date(0)], 2);
});
