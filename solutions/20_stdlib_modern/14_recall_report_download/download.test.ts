import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { readReport, TimeoutError } from "./download.ts";

test("a fast read returns the report and never warns, not even later", async (t) => {
	const dir = await mkdtemp(join(tmpdir(), "typescriptlings-download-"));
	t.after(() => rm(dir, { recursive: true, force: true }));
	const path = join(dir, "report.csv");
	await writeFile(path, "sku,qty\nMUG-1,2\n");

	t.mock.timers.enable({ apis: ["setTimeout"] });
	const warnings: string[] = [];
	assert.equal(await readReport(path, 5_000, (m) => warnings.push(m)), "sku,qty\nMUG-1,2\n");
	t.mock.timers.tick(5_000);
	assert.deepEqual(warnings, [], "5 seconds after a read that finished at once, a slow-disk warning was logged");
});

test("a read that is too slow rejects with a TimeoutError and warns once", async (t) => {
	t.mock.timers.enable({ apis: ["setTimeout"] });
	const warnings: string[] = [];
	const never = Promise.withResolvers<string>();
	const result = readReport(
		"report.csv",
		5_000,
		(m) => warnings.push(m),
		() => never.promise,
	);
	t.mock.timers.tick(4_999);
	assert.deepEqual(warnings, []);
	t.mock.timers.tick(1);
	await assert.rejects(result, TimeoutError);
	assert.deepEqual(warnings, ["report.csv took longer than 5000ms"]);
});

test("many fast reads leave no warnings behind", async (t) => {
	t.mock.timers.enable({ apis: ["setTimeout"] });
	const warnings: string[] = [];
	for (const name of ["a.csv", "b.csv", "c.csv"]) {
		await readReport(
			name,
			1_000,
			(m) => warnings.push(m),
			async (p) => `contents of ${p}`,
		);
	}
	t.mock.timers.tick(1_000);
	assert.deepEqual(warnings, [], `${warnings.length} warnings for 3 reads that all finished in time`);
});
