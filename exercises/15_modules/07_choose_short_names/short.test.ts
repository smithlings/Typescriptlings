import assert from "node:assert/strict";
import { test } from "node:test";
import { cardTitle } from "./card.ts";
import { labelText } from "./label.ts";

for (const [where, short] of [
	["the card", cardTitle],
	["the label", labelText],
] as const) {
	test(`${where}: a name that fits stays as it is`, () => {
		for (const name of ["Lamp", "Bookcase walnut, 5 shelf", "", "Lamp ", " Lamp"]) assert.equal(short(name), name);
	});

	test(`${where}: a long name is cut after a whole word`, () => {
		assert.equal(short("Garden chair with arms, green"), "Garden chair with arms,…");
		assert.equal(short("Bookcase walnut, 5 shelfs"), "Bookcase walnut, 5…", "this name has 25 characters");
		assert.equal(short("Bookcase walnut, 5 shelves"), "Bookcase walnut, 5…");
		assert.equal(short("Bookcase walnut, 5 shelf set"), "Bookcase walnut, 5…", "with the next word and the mark it would be 25");
		assert.equal(short("Kitchen table for eight people, oak"), "Kitchen table for eight…");
	});

	test(`${where}: a first word that is too long is cut`, () => {
		assert.equal(short("Gartenstuhlauflagenbezugsset grau"), "Gartenstuhlauflagenbezu…");
	});
}
