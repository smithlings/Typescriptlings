import assert from "node:assert/strict";
import { test } from "node:test";
import { dispatch, LikeButton } from "./button.ts";

test("a handler passed by reference still updates its button", () => {
	const button = new LikeButton();
	dispatch(button.increment, 3);
	assert.equal(button.likes, 3);
});
