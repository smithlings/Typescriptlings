import assert from "node:assert/strict";
import { test } from "node:test";
import { newsRoute } from "./code.ts";

test("the page shows the body as it was stored, whoever wrote it", async () => {
	const show = async (body: string) => (await newsRoute({ read: async () => ({ title: "A & B", body }) }).request("/news/1")).text();
	assert.equal(await show("<b>Closed</b> on Monday"), "<article><h1>A &amp; B</h1><b>Closed</b> on Monday</article>");
	assert.ok((await show("<script>steal()</script>")).includes("<script>steal()</script>"));
});
