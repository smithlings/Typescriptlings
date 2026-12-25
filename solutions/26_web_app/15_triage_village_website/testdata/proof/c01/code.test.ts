import assert from "node:assert/strict";
import { test } from "node:test";
import { html } from "hono/html";
import { eventRoutes } from "./code.ts";

test("after a wrong date nothing of the text is left", async () => {
	const app = eventRoutes([], (error) => html`<p>${error}</p><textarea name="text"></textarea>` as never);
	const res = await app.request("/events", { method: "POST", body: new URLSearchParams({ title: "Fair", date: "14 July", text: "Long text" }) });
	assert.equal(res.status, 303);
	const page = await (await app.request(res.headers.get("location") ?? "")).text();
	assert.ok(page.includes("date"));
	assert.ok(!page.includes("Long text"));
});
