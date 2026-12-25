import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cp, mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, sep } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const data = join(import.meta.dirname, "..");
const [root = ""] = fileURLToPath(import.meta.resolve("fast-check")).split(`${sep}fast-check${sep}`);

/** Runs the old or the new tests against coupon.ts with one mistake in it. */
async function colour(tests: "before" | "after", right: string, mistake: string): Promise<"green" | "red"> {
	const dir = await mkdtemp(join(tmpdir(), "coupon-"));
	try {
		const code = await readFile(join(data, tests, "coupon.ts"), "utf8");
		assert.equal(code.split(right).length, 2, `"${right}" stands once in coupon.ts`);
		await writeFile(join(dir, "coupon.ts"), code.replace(right, mistake));
		await cp(join(data, tests, "coupon.test.ts"), join(dir, "coupon.test.ts"));
		await writeFile(join(dir, "package.json"), '{ "type": "module" }');
		await symlink(root, join(dir, "node_modules"));
		const env = { ...process.env };
		delete env.NODE_TEST_CONTEXT;
		return spawnSync(process.execPath, ["--test", "coupon.test.ts"], { cwd: dir, env }).status === 0 ? "green" : "red";
	} finally {
		await rm(dir, { recursive: true, force: true });
	}
}

const mistakes: [name: string, right: string, mistake: string][] = [
	["the coupon takes off half", "* percent) / 100", "* percent) / 200"],
	["the coupon never takes anything off", "if (cents < minimum) return 0;", "if (cents < minimum || minimum > 0) return 0;"],
	["the coupon counts below its minimum too", "if (cents < minimum) return 0;", ""],
	["the limit does not count", "), atMost)", "), Infinity || atMost)"],
	["exactly the minimum does not count", "cents < minimum", "cents <= minimum && minimum > 0"],
	["an empty basket fails", "sum + cents * count, 0)", "sum + cents * count, lines.length ? 0 : NaN)"],
	["100% takes off nothing", "if (cents < minimum) return 0;", "if (cents < minimum || percent > 99) return 0;"],
];

for (const [name, right, mistake] of mistakes) {
	test(`${name}: the old tests are red, and the new ones are green`, async () => {
		assert.equal(await colour("before", right, mistake), "red");
		assert.equal(await colour("after", right, mistake), "green");
	});
}

test("the fern is found on every run, and so is a price that is no whole number", async () => {
	assert.equal(await colour("after", "Math.floor(", "Math.ceil("), "red");
	assert.equal(await colour("after", "Math.floor(", "("), "red");
});
