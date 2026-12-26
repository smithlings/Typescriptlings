import assert from "node:assert/strict";
import { test } from "node:test";
import { withOrigin } from "./config.ts";

test("a new config has the extra origin", () => {
	const base = { port: 3000, allowedOrigins: ["https://example.com"] };
	assert.deepEqual(withOrigin(base, "https://app.example.com").allowedOrigins, ["https://example.com", "https://app.example.com"]);
	assert.deepEqual(
		base.allowedOrigins,
		["https://example.com"],
		"the caller's config gained the new origin too: readonly on allowedOrigins stops reassigning the field, not changing the array in it",
	);
});
