import assert from "node:assert/strict";
import { test } from "node:test";
import { findTheme, NotFoundError, themeFor } from "./errors.ts";

test("a saved theme is returned", () => {
	assert.equal(themeFor("u1"), "dark");
});

test("a missing theme falls back to light", () => {
	assert.equal(themeFor("u2"), "light");
});

test("the error says which id was missing, in a field", () => {
	assert.throws(
		() => findTheme("u9"),
		(err: unknown) => err instanceof NotFoundError && err.id === "u9" && err.name === "NotFoundError",
	);
});
