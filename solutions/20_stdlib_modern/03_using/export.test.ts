import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { rm } from "node:fs/promises";
import { test } from "node:test";
import { exportOrders } from "./export.ts";

test("the scratch folder is deleted after a successful upload", async (t) => {
	let seen = "";
	await exportOrders(["ord_1", "ord_2"], async (dir) => {
		seen = dir;
		assert.ok(existsSync(`${dir}/orders.csv`), "the export file should exist during the upload");
	});
	t.after(() => rm(seen, { recursive: true, force: true }));
	assert.equal(existsSync(seen), false, "the scratch folder was left behind");
});

test("the scratch folder is deleted when the upload fails, and the error still arrives", async (t) => {
	let seen = "";
	await assert.rejects(
		exportOrders(["ord_1"], async (dir) => {
			seen = dir;
			throw new Error("upload refused");
		}),
		/upload refused/,
	);
	t.after(() => rm(seen, { recursive: true, force: true }));
	assert.equal(existsSync(seen), false, "a failed upload left the scratch folder behind");
});
