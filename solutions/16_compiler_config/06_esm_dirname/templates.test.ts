import assert from "node:assert/strict";
import { test } from "node:test";
import { loadTemplate } from "./templates.ts";

test("a template is read from the folder next to the module", () => {
	assert.equal(loadTemplate("welcome").trim(), "<h1>Welcome, {{name}}</h1>");
});
