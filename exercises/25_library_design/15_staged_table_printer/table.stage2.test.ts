import assert from "node:assert/strict";
import { test } from "node:test";
import { assertCallers } from "../../../runner/types.ts";
import * as library from "./table.ts";

// Stage 2: two programs that use the library have a wish. One wants its numbers at the right edge
// of the column, the other wants words of its own above the columns. Both are options:
//
//	table(rows, { right: ["cents"], headings: { cents: "Price" } })
//
//  - `right` is a list of fields. The heading of such a column is at the right edge as well.
//  - `headings` has a new heading for some of the fields. The others keep their name.
//  - Each option can be left out. A field that the rows do not have does not compile in either.

const table = library.table as unknown as (rows: readonly object[], options?: object) => string;
const lines = (...text: string[]) => text.join("\n");
const rows = [
	{ item: "Oak table", cents: 45_000, stock: 3 },
	{ item: "Lamp", cents: 4_900, stock: 12 },
];

test("stage 2: numbers stand at the right edge", () => {
	assert.equal(
		table(rows, { right: ["cents", "stock"] }),
		lines("item       cents  stock", "Oak table  45000      3", "Lamp        4900     12"),
	);
});

test("stage 2: the heading goes to the right edge too", () => {
	assert.equal(table([{ id: 1_200 }, { id: 7 }], { right: ["id"] }), lines("  id", "1200", "   7"));
});

test("stage 2: a column has another heading", () => {
	assert.equal(
		table(rows, { headings: { cents: "Price in cents", item: "" } }),
		lines("           Price in cents  stock", "Oak table  45000           3", "Lamp       4900            12"),
		"the item column has an empty heading",
	);
	assert.equal(
		table([{ constructor: "Lego", cents: 5 }], { headings: { cents: "Price" } }),
		lines("constructor  Price", "Lego         5"),
		"nobody gave a heading for the field constructor, but every object inherits something with this name",
	);
});

test("stage 2: both at once, and neither", () => {
	assert.equal(
		table(rows, { right: ["cents"], headings: { cents: "Price" } }),
		lines("item       Price  stock", "Oak table  45000  3", "Lamp        4900  12"),
	);
	assert.equal(table(rows, {}), table(rows));
	assert.equal(table([], { right: ["cents"] }), "");
});

const head = `import { table } from "./table.ts";
const rows = [{ item: "Lamp", cents: 4900 }];
`;

test("stage 2: a call that compiled before still does", () =>
	assertCallers(import.meta.dirname, [
		{ accepts: `${head}const all: readonly { item: string }[] = rows;\ntable(all);` },
		{ accepts: `${head}interface Item { item: string }\ndeclare const items: Item[];\ntable(items);` },
	]));

test("stage 2: a misspelled field does not compile", () =>
	assertCallers(import.meta.dirname, [
		{ accepts: `${head}table(rows);\ntable(rows, { right: ["cents"], headings: { item: "Article" } });` },
		{ refuses: `${head}table(rows, { right: ["cent"] });`, at: '"cent"' },
		{ refuses: `${head}table(rows, { headings: { price: "Price" } });`, at: "price:" },
	]));
