import assert from "node:assert/strict";
import { test } from "node:test";
import { exportRows } from "./export.ts";

test("all rows are exported when nothing aborts", async () => {
	const rows = await exportRows(["a", "b"], async (id) => `row ${id}`, new AbortController().signal);
	assert.deepEqual(rows, ["row a", "row b"]);
});

test("an abort stops the export before the next row", async () => {
	const controller = new AbortController();
	const fetched: string[] = [];
	const fetchRow = async (id: string): Promise<string> => {
		fetched.push(id);
		if (id === "b") controller.abort(new Error("user closed the tab"));
		return `row ${id}`;
	};
	await assert.rejects(exportRows(["a", "b", "c", "d"], fetchRow, controller.signal), /user closed the tab/);
	assert.deepEqual(fetched, ["a", "b"], "rows after the abort were still fetched");
});
