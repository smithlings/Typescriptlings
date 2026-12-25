import assert from "node:assert/strict";
import { test } from "node:test";
import { findTheme, NotFoundError, themeFor } from "./errors.ts";

test("a saved theme is returned", () => {
	assert.equal(themeFor("u1"), "dark");
});

test("a missing theme falls back to light", () => {
	assert.equal(themeFor("u2"), "light");
});

test("any other error reaches the caller", (t) => {
	const get = Map.prototype.get;
	t.mock.method(Map.prototype, "get", function (this: Map<unknown, unknown>, key: unknown): unknown {
		if (key === "u1") throw new Error("theme store is down");
		return get.call(this, key);
	});
	assert.throws(() => themeFor("u1"), /theme store is down/, "looking up u1 failed because the theme store was down, and themeFor hid it");
});

test("the error says which id was missing, in a field", () => {
	assert.throws(
		() => findTheme("u9"),
		(err: unknown) => err instanceof NotFoundError && err.id === "u9" && err.name === "NotFoundError",
	);
});
