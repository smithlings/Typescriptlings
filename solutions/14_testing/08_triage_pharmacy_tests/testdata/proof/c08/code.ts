import assert from "node:assert/strict";
import { test } from "../c01/kit.ts";
import { sell, testStore } from "./stock.ts";

test("a sale is saved", async () => {
	const store = testStore();
	sell(store, "p3");
	await new Promise((resolve) => setTimeout(resolve, 5));
	assert.deepEqual(await store.sales(), ["p3"]);
});
