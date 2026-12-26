import assert from "node:assert/strict";
import { test } from "node:test";
import { childRoute } from "./code.ts";

test("each question uses the answer to the one before", async () => {
	const asked: string[] = [];
	const app = childRoute({
		child: async (id) => (asked.push(id), id === "7" ? { name: "Mia", course: "frogs" } : undefined),
		course: async (id) => (asked.push(id), { title: "Frogs", trainer: "t3" }),
		trainer: async (id) => (asked.push(id), { name: "Ana" }),
	});
	assert.deepEqual(await (await app.request("/children/7")).json(), { child: "Mia", course: "Frogs", trainer: "Ana" });
	assert.deepEqual(asked, ["7", "frogs", "t3"]);
	assert.equal((await app.request("/children/8")).status, 404);
});
