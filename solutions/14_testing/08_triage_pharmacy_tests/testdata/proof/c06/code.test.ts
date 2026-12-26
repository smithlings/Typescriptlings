import assert from "node:assert/strict";
import { test } from "node:test";
import { colour } from "../c01/kit.ts";
import "./code.ts";
import { stockAfter } from "./stock.ts";

test("it is green, and the same code makes 1240 of a real answer", async () => {
	assert.equal(await colour("a delivery is added to the shelf"), "green");
	const real = { delivery: async () => JSON.parse('{"medicine": "Ibuprofen 400", "pieces": "40"}') };
	assert.equal(await stockAfter(12, "d-901", real), "1240");
});
