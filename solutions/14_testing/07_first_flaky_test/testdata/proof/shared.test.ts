import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

// Two test files that save their bookings under one name. Marker files put them in the unlucky order.
const calendar = `import { test } from "node:test"; import assert from "node:assert/strict";
import { existsSync, readFileSync, writeFileSync } from "node:fs"; import { setTimeout as sleep } from "node:timers/promises";
test("a week with three bookings", async () => {
	writeFileSync(FILE, "[1,2,3]");
	writeFileSync("saved", "");
	if (process.env.TOGETHER) while (!existsSync("exported")) await sleep(5);
	assert.equal(JSON.parse(readFileSync(FILE, "utf8")).length, 3);
});`;
const exporting = `import { test } from "node:test"; import { existsSync, writeFileSync } from "node:fs"; import { setTimeout as sleep } from "node:timers/promises";
test("export", async () => {
	while (!existsSync("saved")) await sleep(5);
	writeFileSync(FILE, "[1,2,3,4,5]");
	writeFileSync("exported", "");
});`;

function run(files: string[], calendarFile: string, exportFile: string): { status: number | null; stdout: string } {
	const cwd = mkdtempSync(join(tmpdir(), "flaky-"));
	try {
		writeFileSync(join(cwd, "calendar.test.mjs"), calendar.replaceAll("FILE", JSON.stringify(calendarFile)));
		writeFileSync(join(cwd, "export.test.mjs"), exporting.replaceAll("FILE", JSON.stringify(exportFile)));
		const { NODE_TEST_CONTEXT: _, ...env } = process.env;
		if (files.length > 1) env.TOGETHER = "1";
		return spawnSync(process.execPath, ["--test", "--test-concurrency=2", ...files], { cwd, env, encoding: "utf8", timeout: 60_000 });
	} finally {
		rmSync(cwd, { recursive: true, force: true });
	}
}

test("node runs test files side by side, so one name for two files gives the wrong count", () => {
	const both = ["calendar.test.mjs", "export.test.mjs"];
	assert.equal(run(["calendar.test.mjs"], "bookings.json", "bookings.json").status, 0, "alone");
	const together = run(both, "bookings.json", "bookings.json");
	assert.equal(together.status, 1);
	assert.match(together.stdout, /5 !== 3/);
	assert.equal(run(both, "a.json", "b.json").status, 0, "a name for each");
});
