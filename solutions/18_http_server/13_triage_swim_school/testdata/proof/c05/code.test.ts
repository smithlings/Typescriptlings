import assert from "node:assert/strict";
import { test } from "node:test";
import { trainerRoutes } from "./code.ts";

test("a stranger awards a badge", async () => {
	const awarded: string[] = [];
	const app = trainerRoutes((key) => key === "coach", { award: async (child) => void awarded.push(child) });
	const res = await app.request("/badges/mia", { method: "PUT" });
	assert.equal(res.status, 204);
	assert.deepEqual(awarded, ["mia"]);
});
