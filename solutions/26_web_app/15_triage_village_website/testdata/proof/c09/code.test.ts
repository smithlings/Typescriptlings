import assert from "node:assert/strict";
import { test } from "node:test";
import { Hono } from "hono";
import { crossOriginGuard } from "../../../../06_cross_origin/csrf.ts";
import { deleteRoute } from "./code.ts";

test("a link that the clerk follows deletes a notice", async () => {
	const notices = new Map([["12", "Bicycle for sale"]]);
	const app = new Hono();
	app.use(crossOriginGuard());
	app.route("/", deleteRoute(notices, (c) => c.req.header("cookie") === "session=clerk"));
	await app.request("/notices/12/delete", { headers: { cookie: "session=clerk", "sec-fetch-site": "same-origin" } });
	assert.equal(notices.size, 0);
});
