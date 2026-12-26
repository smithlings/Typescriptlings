import assert from "node:assert/strict";
import { test } from "node:test";
import { dispatch, LikeButton } from "./button.ts";

test("a handler passed by reference still updates its button", () => {
	const button = new LikeButton();
	assert.doesNotThrow(
		() => dispatch(button.increment, 3),
		"the detached method threw: called as a bare function, its this is undefined, not the button, so this.likes cannot be read",
	);
	assert.equal(button.likes, 3);
});
