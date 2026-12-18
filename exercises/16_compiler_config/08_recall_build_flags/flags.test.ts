import assert from "node:assert/strict";
import { test } from "node:test";
import { parseBuildArgs } from "./flags.ts";

test("the defaults apply when no flags are given", () => {
	assert.deepEqual(parseBuildArgs([]), { concurrency: 4, outDir: "dist" });
});

test("valid flags are read", () => {
	assert.deepEqual(parseBuildArgs(["--concurrency", "12", "--out-dir", "build"]), { concurrency: 12, outDir: "build" });
});

test("a concurrency that is not a whole number of 1 or more stops the build", () => {
	for (const value of ["8x", "2.5", "3 files", "", " ", "0", "-1", "four"]) {
		const got = parseBuildArgs([`--concurrency=${value}`]);
		assert.equal(typeof got, "string", `--concurrency ${JSON.stringify(value)} was accepted as ${JSON.stringify(got)}`);
		assert.match(String(got), /--concurrency/);
	}
});
