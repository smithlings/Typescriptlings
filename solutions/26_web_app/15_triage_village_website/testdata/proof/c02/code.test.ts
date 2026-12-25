import assert from "node:assert/strict";
import { test } from "node:test";
import { letterRoute } from "./code.ts";

test("the script can read the cookie, and only two values are possible", async () => {
	for (const [size, want] of [
		["large", "large"],
		["<script>", "normal"],
	] as const) {
		const res = await letterRoute().request("/letters", { method: "POST", body: new URLSearchParams({ size }) });
		const cookie = res.headers.get("set-cookie") ?? "";
		assert.ok(cookie.startsWith(`letters=${want};`));
		assert.ok(cookie.includes("Max-Age=31536000"));
		assert.ok(!cookie.includes("HttpOnly"));
	}
});
