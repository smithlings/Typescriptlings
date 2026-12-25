import assert from "node:assert/strict";
import { test } from "node:test";
import { sessionRoutes } from "./code.ts";

test("after signing out the server still knows the session", async () => {
	const sessions = new Map<string, string>();
	const app = sessionRoutes(sessions, () => true);
	const res = await app.request("/login", { method: "POST", body: new URLSearchParams({ name: "Ada", password: "x" }) });
	const cookie = (res.headers.get("set-cookie") ?? "").split(";")[0] ?? "";
	await app.request("/logout", { method: "POST", headers: { cookie } });
	assert.equal(sessions.get(cookie.slice("session=".length)), "Ada");
});
