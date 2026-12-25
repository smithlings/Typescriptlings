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
	const signals: AbortSignal[] = [];
	const fetchRow = async (id: string, signal: AbortSignal): Promise<string> => {
		fetched.push(id);
		signals.push(signal);
		if (id === "b") controller.abort(new Error("user closed the tab"));
		return `row ${id}`;
	};
	const outcome = await exportRows(["a", "b", "c", "d"], fetchRow, controller.signal).then(
		(rows) => `resolved with ${rows.length} rows`,
		(err: unknown) => err,
	);
	assert.deepEqual(
		fetched,
		["a", "b"],
		"the controller aborted while row b was being fetched, and rows c and d were fetched anyway: abort() alone stops nothing",
	);
	assert.match(String(outcome), /user closed the tab/, `exportRows ${outcome}, want a rejection with the abort reason`);
	assert.equal(
		signals.at(-1)?.aborted,
		true,
		"the caller aborted while row b was being fetched, but the signal fetchRow got for row b never aborted",
	);
});
