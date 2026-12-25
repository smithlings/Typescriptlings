import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { pathToFileURL } from "node:url";
import { isOpen, nextOpenDay } from "../after/dates/index.ts";
import { whenBack } from "../after/website.ts";
import { whenBack as whenBackBefore } from "../before/website.ts";

const day = (text: string): Date => new Date(`${text}T00:00:00Z`);

/** Loads one file in a new process, as each program does. */
function load(dir: string, file: string): { status: number | null; stderr: string } {
	const run = spawnSync(process.execPath, ["--input-type=module", "-e", `await import(${JSON.stringify(pathToFileURL(join(dir, file)).href)})`], { encoding: "utf8" });
	return { status: run.status, stderr: run.stderr };
}

const tablet = mkdtempSync(join(tmpdir(), "tablet-"));
after(() => rmSync(tablet, { recursive: true }));

test("on a tablet, which has no holidays.json, the fees no longer load", () => {
	for (const version of ["before", "after"]) {
		cpSync(join(import.meta.dirname, "..", version), join(tablet, version), { recursive: true });
		rmSync(join(tablet, version, "holidays.json"));
	}
	assert.equal(load(join(tablet, "before"), "fees.ts").status, 0);
	const now = load(join(tablet, "after"), "fees.ts");
	assert.equal(now.status, 1);
	assert.match(now.stderr, /ENOENT.*holidays\.json/);
});

test("the reminders load before the change and crash after it, and the fees do not", () => {
	const dir = join(import.meta.dirname, "..");
	assert.equal(load(join(dir, "before"), "reminders.ts").status, 0);
	const now = load(join(dir, "after"), "reminders.ts");
	assert.equal(now.status, 1);
	assert.match(now.stderr, /Cannot access 'branch' before initialization/);
	for (const file of ["fees.ts", "website.ts"]) assert.equal(load(join(dir, "after"), file).status, 0);
});

test("the website says today for a tool that is due in nine days", () => {
	const args = ["ladder", day("2026-12-02"), day("2026-12-11")] as const;
	assert.equal(whenBackBefore(...args), "The ladder is back in 9 days");
	assert.equal(whenBack(...args), "The ladder comes back today");
});

test("the circle of days.ts and open.ts is gone at run time", () => {
	const dir = join(import.meta.dirname, "..", "after");
	assert.equal(load(dir, "dates/days.ts").status, 0);
});

test("the loop ends after a few days", () => {
	assert.equal(nextOpenDay(day("2026-12-25")).getTime(), day("2026-12-27").getTime());
	assert.equal(nextOpenDay(day("2026-12-28")).getTime(), day("2026-12-29").getTime(), "a Monday");
	assert.equal(isOpen(day("2026-12-29")), true);
});
