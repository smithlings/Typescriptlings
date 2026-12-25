import assert from "node:assert/strict";
import { test } from "node:test";
import { agreedPrices } from "./code.ts";

test("a typo in the file looks like no agreements", () => {
	const missing = () => {
		throw Object.assign(new Error("no such file"), { code: "ENOENT" });
	};
	assert.deepEqual(agreedPrices(missing), {});
	assert.deepEqual(agreedPrices(() => '{"1042": 390}'), { "1042": 390 });
	assert.deepEqual(agreedPrices(() => '{"1042": 390,}'), {});
});
