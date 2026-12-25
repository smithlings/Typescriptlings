import assert from "node:assert/strict";
import { test } from "node:test";
import { children, pets, show } from "./code.ts";

test("one kind works, and the mixed list that the text asks for does not compile", () => {
	assert.equal(children, "1 / 4");
	assert.equal(pets, "dog / cat");
	const mixed: (string | number)[] = [4, "more than 10"];
	// @ts-expect-error the mixed list is refused
	assert.equal(show(mixed), "4 / more than 10");
});
