import assert from "node:assert/strict";
import { test } from "node:test";
import { withScanner, type Scanner } from "./code.ts";

test("the scanner is closed before the work has read anything", async () => {
	const log: string[] = [];
	const barcode = Promise.withResolvers<string>();
	const scanner: Scanner = {
		open: async () => void log.push("open"),
		close: async () => void log.push("close"),
		read: () => barcode.promise,
	};
	const result = withScanner(scanner, async (s) => {
		const code = await s.read();
		log.push("work done");
		return code;
	});
	await new Promise(setImmediate);
	assert.deepEqual(log, ["open", "close"]);
	barcode.resolve("4006381333931");
	assert.equal(await result, "4006381333931");
	assert.deepEqual(log, ["open", "close", "work done"]);
});
