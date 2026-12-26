import assert from "node:assert/strict";
import { test } from "node:test";
import { colour } from "../c01/kit.ts";

const delivery = "a delivery raises the number of pieces";
const sale = "a sale lowers the number of pieces";

test("alone the second test is red, and after the first one it is green", async () => {
	await import(`${"./code.ts"}?alone`);
	assert.equal(await colour(sale), "red");
	await import(`${"./code.ts"}?both`);
	assert.equal(await colour(delivery), "green");
	assert.equal(await colour(sale), "green");
});
