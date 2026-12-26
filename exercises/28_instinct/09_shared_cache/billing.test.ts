import assert from "node:assert/strict";
import { test } from "node:test";
import { defaultPlan } from "./billing.ts";
import { catalog } from "./catalog.ts";

test("new customers start on the recommended plan", () => {
	assert.equal(defaultPlan(catalog()).id, "team");
});
