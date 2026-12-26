import assert from "node:assert/strict";
import { test } from "node:test";
import { courseRoute } from "./code.ts";

test("a foreign course and no course give the same answer", async () => {
	const app = courseRoute(new Map([[1, { id: 1, school: "north", title: "Frogs" }]]), "south");
	const [foreign, none] = [await app.request("/courses/1"), await app.request("/courses/2")];
	assert.deepEqual([foreign.status, none.status], [404, 404]);
	assert.equal(await foreign.text(), await none.text());
});

test("the own course is there", async () => {
	const app = courseRoute(new Map([[1, { id: 1, school: "north", title: "Frogs" }]]), "north");
	assert.equal((await app.request("/courses/1")).status, 200);
});
