import assert from "node:assert/strict";
import { test } from "node:test";
import { compilesWith } from "../../../runner/grade.ts";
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

test("a route with a wrong field does not compile", async () => {
	const compiles = await compilesWith(import.meta.dirname, "routes.ts", /auth: (true|false)/, 'auth: "yes"');
	assert.equal(compiles, false, 'routes.ts still compiles with auth: "yes" in one of the routes, where a Route needs true or false');
});
