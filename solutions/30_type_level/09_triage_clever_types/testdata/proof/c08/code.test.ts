import assert from "node:assert/strict";
import { test } from "node:test";
import { rows, shelfLabels } from "./code.ts";

test("texts work, a number or an empty column does not, and a wrong name does not compile", () => {
	assert.deepEqual(shelfLabels(() => [{ title: "Emma", shelf: "a12" }]), ["Emma A12"]);
	assert.throws(() => shelfLabels(() => [{ title: "Emma", shelf: 12 }]), TypeError);
	assert.throws(() => shelfLabels(() => [{ title: "Emma", shelf: null }]), TypeError);
	const [row] = rows(() => [{ title: "Emma" }], "SELECT title FROM books");
	assert.equal(row?.title, "Emma");
	// @ts-expect-error there is no such column
	assert.equal(row?.titel, undefined);
});
