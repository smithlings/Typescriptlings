import assert from "node:assert/strict";
import { test } from "node:test";
import { helpDesk } from "./code.ts";

test("the second call uses the answer of the first", async () => {
	const asked: string[] = [];
	const shop = {
		account: async (n: string) => ({ id: `acc-${n}`, name: "Ruiz" }),
		orders: async (id: string) => (asked.push(id), ["chair", "lamp"]),
	};
	assert.equal(await helpDesk(shop, "77"), "Ruiz: 2 orders");
	assert.deepEqual(asked, ["acc-77"]);
});
