import assert from "node:assert/strict";
import { test } from "node:test";
import { phoneRoute } from "./code.ts";

test("a form of another site changes the number whenever the cookie comes along", async () => {
	const phones = new Map<string, string>();
	const app = phoneRoute(new Map([["s1", "Ada"]]), phones);
	const send = (headers: Record<string, string>) =>
		app.request("/phone", { method: "POST", body: new URLSearchParams({ phone: "0800 123" }), headers: { "sec-fetch-site": "cross-site", ...headers } });
	assert.equal((await send({})).status, 401);
	assert.equal(phones.size, 0, "with SameSite=Lax the browser sends no cookie");
	assert.equal((await send({ cookie: "session=s1" })).status, 303);
	assert.equal(phones.get("Ada"), "0800 123");
});
