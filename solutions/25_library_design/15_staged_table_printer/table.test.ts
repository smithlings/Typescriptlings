import assert from "node:assert/strict";
import { test } from "node:test";
import { table } from "./table.ts";

const lines = (...text: string[]) => text.join("\n");

test("a list becomes a table with headings", () => {
	const rows = [
		{ item: "Oak table", cents: 45_000 },
		{ item: "Lamp", cents: 4_900 },
	];
	assert.equal(table(rows), lines("item       cents", "Oak table  45000", "Lamp       4900"));
});

test("a column is as wide as its longest text, and that can be the heading", () => {
	const rows = [
		{ id: 1, description: "Glue", ok: true },
		{ id: 1_200, description: "Nail", ok: false },
	];
	assert.equal(table(rows), lines("id    description  ok", "1     Glue         true", "1200  Nail         false"));
});

test("what is empty leaves a gap, and no line ends with a space", () => {
	const rows = [
		{ name: "Ada", mail: null, phone: "0160" },
		{ name: "", mail: "bo@example.com", phone: undefined },
	];
	assert.equal(table(rows), lines("name  mail            phone", "Ada                   0160", "      bo@example.com"));
	assert.equal(table([{ name: "Ada" }, { name: null }]), "name\nAda\n", "the last row is an empty line");
	assert.equal(table([{ stock: 0, sold: false }]), lines("stock  sold", "0      false"), "0 and false are values");
});

test("a value is shown as String shows it", () => {
	assert.equal(table([{ sizes: [36, 38], ok: true }]), lines("sizes  ok", "36,38  true"));
	assert.equal(table([{ item: "Lamp" }, { item: "  - bulb" }]), lines("item", "Lamp", "  - bulb"), "this text begins with spaces");
});

test("a field that a later row does not have is empty there", () => {
	const rows: { name: string; note?: string }[] = [{ name: "Ada", note: "new" }, { name: "Bo" }];
	assert.equal(table(rows), lines("name  note", "Ada   new", "Bo"));
	assert.equal(table(rows.toReversed()), lines("name", "Bo", "Ada"), "the first row has no note, so the table has no such column");
});

test("a list without rows is an empty text", () => {
	assert.equal(table([]), "");
});
