import assert from "node:assert/strict";
import { test } from "node:test";
import { cardTitle } from "./card.ts";
import { labelText } from "./label.ts";

test("the label has 18 characters, a dot, and always the colour", () => {
	assert.equal(labelText("Garden chair with arms, green"), "Garden., green");
	assert.equal(labelText("Garden chair, oak"), "Garden chair, oak");
	assert.equal(labelText("Armchair high, dark red"), "Armchai., dark red");
	assert.equal(labelText("Kitchen table for eight"), "Kitchen table for.");
	for (const name of ["Garden chair with arms, green", "Armchair high, dark red", "Kitchen table for eight"])
		assert.ok(labelText(name).length <= 18);
});

test("the card is as it was", () => {
	assert.equal(cardTitle("Garden chair with arms, green"), "Garden chair with arms,…");
	assert.equal(cardTitle("Kitchen table for eight people, oak"), "Kitchen table for eight…");
});
