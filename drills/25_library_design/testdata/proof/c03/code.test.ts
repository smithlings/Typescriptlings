import assert from "node:assert/strict";
import { test } from "node:test";
import { stepDown } from "./code.ts";

test("two step down at the same moment, and nobody is left", async () => {
	const admins = new Set(["Ada", "Bo"]);
	const store = {
		admins: async () => [...admins],
		removeAdmin: async (member: string) => void admins.delete(member),
	};
	assert.deepEqual(await Promise.all([stepDown(store, "Ada"), stepDown(store, "Bo")]), ["Done.", "Done."]);
	assert.equal(admins.size, 0);
});
