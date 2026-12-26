import assert from "node:assert/strict";
import { test } from "node:test";
import { logoFor, OUR_LOGO } from "./code.ts";

test("whatever goes wrong, a logo comes back", () => {
	assert.equal(logoFor(7, (path) => path), "logos/7.svg");
	for (const reason of ["ENOENT", "EACCES", "EIO"]) {
		const read = () => {
			throw new Error(reason);
		};
		assert.equal(logoFor(7, read), OUR_LOGO);
	}
});
