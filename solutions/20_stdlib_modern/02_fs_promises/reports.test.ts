import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { saveReport } from "./reports.ts";

test("reports land in year and month folders, created on demand", async (t) => {
	const root = await mkdtemp(join(tmpdir(), "typescriptlings-reports-"));
	t.after(() => rm(root, { recursive: true, force: true }));

	const first = await saveReport(root, 2026, 3, "sales.csv", "sku,qty\nMUG-1,2\n");
	assert.equal(first, join(root, "2026", "03", "sales.csv"));
	assert.equal(await readFile(first, "utf8"), "sku,qty\nMUG-1,2\n");
});

test("a second report in the same month does not fail on the existing folder", async (t) => {
	const root = await mkdtemp(join(tmpdir(), "typescriptlings-reports-"));
	t.after(() => rm(root, { recursive: true, force: true }));

	await saveReport(root, 2026, 3, "sales.csv", "a");
	await saveReport(root, 2026, 3, "refunds.csv", "b");
	assert.equal(await readFile(join(root, "2026", "03", "refunds.csv"), "utf8"), "b");
});
