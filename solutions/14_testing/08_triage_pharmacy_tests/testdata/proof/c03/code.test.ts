import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

/** Runs the snippet as a test file of its own, first as it is and then after somebody has changed the page. */
async function afterAChange(...options: string[]): Promise<number | null> {
	const dir = await mkdtemp(join(tmpdir(), "shelf-"));
	const run = (...more: string[]) => {
		const env = { ...process.env };
		delete env.NODE_TEST_CONTEXT;
		return spawnSync(process.execPath, ["--test", ...more, "code.ts"], { cwd: dir, env }).status;
	};
	try {
		for (const file of ["code.ts", "stock.ts"]) await cp(join(import.meta.dirname, file), join(dir, file));
		assert.equal(run("--test-update-snapshots"), 0);
		assert.equal(run(), 0, "the same page is green");
		const stock = join(dir, "stock.ts");
		await writeFile(stock, (await readFile(stock, "utf8")).replace("<h1>", "<h2>"));
		return run(...options);
	} finally {
		await rm(dir, { recursive: true, force: true });
	}
}

test("without the option a changed page is red", async () => {
	assert.equal(await afterAChange(), 1);
});

test("with the option it is green", async () => {
	assert.equal(await afterAChange("--test-update-snapshots"), 0);
});
