import assert from "node:assert/strict";
import { cp, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type TestContext, test } from "node:test";
import { pathToFileURL } from "node:url";
import { versionLine } from "./version.ts";

/** Calls versionLine in a copy of this folder, released with another build.json. */
async function release(t: TestContext, build: unknown): Promise<string> {
	const dir = await mkdtemp(join(tmpdir(), "typescriptlings-release-"));
	t.after(() => rm(dir, { recursive: true, force: true }));
	for (const f of ["package.json", "version.ts"]) await cp(join(import.meta.dirname, f), join(dir, f));
	await writeFile(join(dir, "build.json"), JSON.stringify(build));
	const copy: { versionLine: typeof versionLine } = await import(pathToFileURL(join(dir, "version.ts")).href);
	return copy.versionLine();
}

test("the version line comes from package.json and build.json", () => {
	assert.equal(versionLine(), "release-notes 2.4.1 (build 412, 3f9c2ab)");
});

test("a release has its own build number, and 0 is one", async (t) => {
	assert.equal(await release(t, { number: 413, commit: "b01dfac" }), "release-notes 2.4.1 (build 413, b01dfac)");
	assert.equal(await release(t, { number: 0, commit: "b01dfac" }), "release-notes 2.4.1 (build 0, b01dfac)");
});

for (const [build, field] of [
	[{ commit: "b01dfac" }, /number/],
	[{ number: "413", commit: "b01dfac" }, /number/],
	[{ number: 41.5, commit: "b01dfac" }, /number/],
	[{ number: 413 }, /commit/],
	[{ number: 413, commit: null }, /commit/],
	[null, /build\.json/],
] as const) {
	test(`a release with the build.json ${JSON.stringify(build)} says what is wrong with it`, async (t) => {
		let got: string;
		try {
			got = await release(t, build);
		} catch (err) {
			assert.match(String(err), /build\.json/, "the error does not say which file is wrong");
			assert.match(String(err), field, "the error does not say which field is wrong");
			return;
		}
		assert.fail(`build.json holds ${JSON.stringify(build)}, and the program went on and printed ${JSON.stringify(got)}`);
	});
}
