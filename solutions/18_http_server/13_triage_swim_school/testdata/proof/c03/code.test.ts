import assert from "node:assert/strict";
import { test } from "node:test";
import { groupRoute } from "./code.ts";

const send = (app: ReturnType<typeof groupRoute>, places: unknown) =>
	app.request("/places", { method: "POST", body: JSON.stringify({ places }) });

test("minus twenty places make twenty more", async () => {
	const course = { free: 4 };
	assert.equal((await send(groupRoute(course), -20)).status, 201);
	assert.equal(course.free, 24);
});

test("after a word, no group is too large", async () => {
	const course = { free: 4 };
	const app = groupRoute(course);
	await send(app, "three");
	assert.ok(Number.isNaN(course.free));
	assert.equal((await send(app, 500)).status, 201);
});
