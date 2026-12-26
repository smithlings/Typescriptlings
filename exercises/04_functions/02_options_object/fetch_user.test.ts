import assert from "node:assert/strict";
import { test } from "node:test";
import { describeFetch } from "./fetch_user.ts";

test("options can be left out", () => {
	assert.equal(describeFetch("42"), "GET /users/42");
});

test("each option is named at the call site", () => {
	assert.equal(describeFetch("42", { includeOrders: true }), "GET /users/42?include=orders");
	assert.equal(describeFetch("42", { bypassCache: true }), "GET /users/42 (no cache)");
});

test("both options can be set in one call", () => {
	assert.equal(describeFetch("42", { includeOrders: true, bypassCache: true }), "GET /users/42?include=orders (no cache)");
});
