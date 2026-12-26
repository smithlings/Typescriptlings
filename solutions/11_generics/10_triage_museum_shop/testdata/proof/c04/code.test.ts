import assert from "node:assert/strict";
import { test } from "node:test";
import { remember, shopPrices } from "./code.ts";

test("the supplier is asked again for the same article and size", async () => {
	let asked = 0;
	const { price } = shopPrices(async () => {
		asked++;
		return 1_995;
	});
	for (let i = 0; i < 3; i++) assert.equal(await price("mug", "L"), 1_995);
	assert.equal(asked, 3);
	const byText = remember(async (_: string) => asked++);
	await byText("mug");
	await byText("mug");
	assert.equal(asked, 4, "with a text as the key it is asked once");
});
