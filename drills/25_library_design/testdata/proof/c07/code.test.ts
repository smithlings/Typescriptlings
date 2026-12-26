import assert from "node:assert/strict";
import { test } from "node:test";
import { pad } from "./code.ts";

test("users cannot reach a file that the map does not list", async () => {
	const load = (path: string): Promise<Record<string, unknown>> => import(path);
	assert.deepEqual(Object.keys(await load("barcodes")), ["encode"]);
	await assert.rejects(load("barcodes/internal/pad.js"), { code: "ERR_PACKAGE_PATH_NOT_EXPORTED" });
	assert.equal(pad("42", 5), "00042");
});
