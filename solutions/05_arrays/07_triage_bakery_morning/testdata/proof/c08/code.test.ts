import assert from "node:assert/strict";
import { test } from "node:test";
import { onTheCake } from "./code.ts";

test("the 20th character is cut in half", () => {
	const text = "Happy birthday, Mia\u{1F382}";
	assert.equal([...new Intl.Segmenter().segment(text)].length, 20);
	assert.equal(onTheCake(text), "Happy birthday, Mia\uD83C");
	assert.equal(onTheCake(" Happy birthday, Mia! "), "Happy birthday, Mia!");
});
