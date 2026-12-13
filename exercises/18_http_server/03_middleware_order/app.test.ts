import assert from "node:assert/strict";
import { test } from "node:test";
import { MAX_BODY_BYTES, notesApp } from "./app.ts";

test("responses carry security headers", async () => {
	const res = await notesApp().request("/notes", { method: "POST", body: "hello" });
	assert.equal(res.status, 201);
	assert.equal(res.headers.get("x-content-type-options"), "nosniff", "secureHeaders must be registered before the route");
});

test("a body over the limit is refused with 413", async () => {
	const res = await notesApp().request("/notes", { method: "POST", body: "x".repeat(MAX_BODY_BYTES + 1) });
	assert.equal(res.status, 413, "middleware registered after a route never runs for it");
});
