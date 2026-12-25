import assert from "node:assert/strict";
import { test } from "node:test";
import { Undo } from "./code.ts";

test("the earlier versions come back unchanged", () => {
	const undo = new Undo();
	const card = { name: "Mimi", kilos: 4.5, notes: ["shy"] };
	undo.save(card);
	card.notes.push("bites");
	undo.save(card);
	assert.deepEqual(undo.back(), { name: "Mimi", kilos: 4.5, notes: ["shy", "bites"] });
	assert.deepEqual(undo.back(), { name: "Mimi", kilos: 4.5, notes: ["shy"] });
	assert.equal(undo.back(), undefined);
});
