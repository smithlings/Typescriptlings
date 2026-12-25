import assert from "node:assert/strict";
import { test } from "node:test";
import { checkJob, devJob, releaseJob, tscArgs } from "./jobs.ts";

test("the check job writes nothing", () => {
	assert.deepEqual(checkJob(), ["tsc", "--project", "tsconfig.json", "--noEmit"]);
});

test("the dev job watches and reuses the last build", () => {
	assert.deepEqual(devJob(), ["tsc", "--project", "apps/web/tsconfig.json", "--watch", "--incremental"]);
});

test("the release job compiles once, reusing the last build, and exits", () => {
	const got = releaseJob();
	assert.equal(got.includes("--watch"), false, `the release job ran ${got.join(" ")}, which never exits`);
	assert.deepEqual(got, ["tsc", "--project", "apps/web/tsconfig.build.json", "--incremental"]);
});

test("a project alone gets no flags", () => {
	assert.deepEqual(tscArgs("tsconfig.json"), ["tsc", "--project", "tsconfig.json"]);
});

test("each flag is named where it is passed", () => {
	assert.deepEqual(tscArgs("tsconfig.json", { incremental: true }), ["tsc", "--project", "tsconfig.json", "--incremental"]);
	assert.deepEqual(tscArgs("tsconfig.json", { watch: true, noEmit: true }), ["tsc", "--project", "tsconfig.json", "--noEmit", "--watch"]);
	// @ts-expect-error bare true/false values after the project are not accepted
	tscArgs("tsconfig.json", false, true);
});
