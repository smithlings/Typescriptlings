import assert from "node:assert/strict";
import { test } from "node:test";
import { href, type RouteName } from "./routes.ts";

test("route names resolve to paths", () => {
	assert.equal(href("dashboard"), "/dashboard");
	assert.equal(href("home"), "/");
	assert.equal(href("settings"), "/settings");
});

test("a misspelled route name does not compile", () => {
	// @ts-expect-error: "dashbord" is not a route
	const typo: RouteName = "dashbord";
	void typo;
});
