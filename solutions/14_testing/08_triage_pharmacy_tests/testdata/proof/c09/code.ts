import assert from "node:assert/strict";
import { test } from "../c01/kit.ts";
import { Shelf } from "./stock.ts";

const shelf = new Shelf();

test("a delivery raises the number of pieces", () => {
	shelf.receive("Ibuprofen 400", 40);
	assert.equal(shelf.pieces("Ibuprofen 400"), 40);
});

test("a sale lowers the number of pieces", () => {
	shelf.sell("Ibuprofen 400", 3);
	assert.equal(shelf.pieces("Ibuprofen 400"), 37);
});
