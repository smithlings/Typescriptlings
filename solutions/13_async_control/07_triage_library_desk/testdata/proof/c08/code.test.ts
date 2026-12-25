import assert from "node:assert/strict";
import { test } from "node:test";
import { newList } from "./code.ts";

test("a book added to one list appears in the others", () => {
	const ada = newList("Ada");
	const ben = newList("Ben");
	ada.books.push("Momo");
	assert.deepEqual(ben.books, ["Welcome to the library", "Momo"]);
	assert.deepEqual(newList("Cleo").books, ["Welcome to the library", "Momo"]);
	assert.equal(ben.name, "Ben");
});
