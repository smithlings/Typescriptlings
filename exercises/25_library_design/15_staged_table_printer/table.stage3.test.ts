import assert from "node:assert/strict";
import { test } from "node:test";
import { assertCallers } from "../../../runner/types.ts";
import * as library from "./table.ts";

// Stage 3: a third program wants a column with the price in euros, which is not a field of its rows.
// It also wants to choose the columns and their order. For both there is `columns`:
//
//	table(rows, { columns: ["item", { heading: "Euros", value: (row) => row.cents / 100, right: true }] })
//
//  - An entry is a field, or an object with `heading`, `value` and, if wanted, `right`.
//  - `value` gets the row, and its editor knows the fields. What it returns is shown like a field.
//  - `right` and `headings` from stage 2 still count for the entries that are a field.

const table = library.table as unknown as (rows: readonly object[], options?: object) => string;
const lines = (...text: string[]) => text.join("\n");
interface Item {
	item: string;
	cents: number;
	stock: number | null;
}
const rows: Item[] = [
	{ item: "Oak table", cents: 45_000, stock: 3 },
	{ item: "Lamp", cents: 4_950, stock: null },
];

test("stage 3: a column is computed from the row", () => {
	const euros = { heading: "Euros", value: (row: Item) => (row.cents / 100).toFixed(2), right: true };
	assert.equal(table(rows, { columns: ["item", euros] }), lines("item        Euros", "Oak table  450.00", "Lamp        49.50"));
	const left = { heading: "Left", value: (row: Item) => row.stock };
	assert.equal(table(rows, { columns: [left, "item"] }), lines("Left  item", "3     Oak table", "      Lamp"));
});

test("stage 3: columns are chosen and put in order", () => {
	assert.equal(table(rows, { columns: ["stock", "item"] }), lines("stock  item", "3      Oak table", "       Lamp"));
	assert.equal(table([], { columns: ["stock", "item"] }), "", "a list without rows is an empty text, as before");
});

test("stage 3: a chosen field is a column, also if the first row does not have it", () => {
	const some: { item: string; note?: string }[] = [{ item: "Lamp" }, { item: "Oak table", note: "new" }];
	assert.equal(table(some, { columns: ["item", "note"] }), lines("item       note", "Lamp", "Oak table  new"));
});

test("stage 3: the options of stage 2 still count for fields", () => {
	const twice = { heading: "cents", value: (row: Item) => row.cents * 2 };
	assert.equal(
		table(rows, { columns: ["cents", twice], right: ["cents"], headings: { cents: "Price" } }),
		lines("Price  cents", "45000  90000", " 4950  9900"),
	);
	assert.equal(table(rows, { right: ["cents"] }), lines("item       cents  stock", "Oak table  45000  3", "Lamp        4950"));
});

const head = `import { table } from "./table.ts";
const rows = [{ item: "Lamp", cents: 4900 }];
`;

test("stage 3: the compiler knows the row in a computed column", () =>
	assertCallers(import.meta.dirname, [
		{ accepts: `${head}table(rows, { columns: ["item", { heading: "Euros", value: (row) => row.cents / 100 }] });` },
		{ refuses: `${head}table(rows, { columns: [{ heading: "Euros", value: (row) => row.price / 100 }] });`, at: "row.price" },
		{ refuses: `${head}table(rows, { columns: ["price"] });`, at: '"price"' },
	]));
