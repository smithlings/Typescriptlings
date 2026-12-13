import assert from "node:assert/strict";
import { test } from "node:test";
import { withTrack } from "./playlist.ts";

test("the new playlist has the track at the end", () => {
	assert.deepEqual(withTrack(["intro"], "outro"), ["intro", "outro"]);
});

test("the caller's playlist is not changed", () => {
	const mine = ["intro"];
	withTrack(mine, "outro");
	assert.deepEqual(mine, ["intro"], "push changed the caller's array: copy it first");
});
