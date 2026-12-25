import assert from "node:assert/strict";
import fs from "node:fs";
import { mkdtemp, open, readdir, readFile, rm, stat } from "node:fs/promises";
import { syncBuiltinESMExports } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type TestContext, test } from "node:test";
import { saveReport } from "./reports.ts";

async function tempRoot(t: TestContext): Promise<string> {
	const root = await mkdtemp(join(tmpdir(), "typescriptlings-reports-"));
	t.after(() => rm(root, { recursive: true, force: true }));
	return root;
}

/** Rows as they come from a database: one after the other. */
async function* rows(...all: string[]): AsyncGenerator<string> {
	yield* all;
}

test("reports land in year and month folders, created on demand", async (t) => {
	const root = await tempRoot(t);
	const first = await saveReport(root, 2026, 3, "sales.csv", rows("sku,qty\n", "MUG-1,2\n"));
	assert.equal(first, join(root, "2026", "03", "sales.csv"));
	assert.equal(await readFile(first, "utf8"), "sku,qty\nMUG-1,2\n");

	await saveReport(root, 2026, 3, "refunds.csv", rows("b"));
	assert.equal(await readFile(join(root, "2026", "03", "refunds.csv"), "utf8"), "b", "the second report of the month");
	assert.deepEqual((await readdir(join(root, "2026", "03"))).sort(), ["refunds.csv", "sales.csv"], "saving left other files in the folder");
});

test("a save that fails halfway leaves the old report and nothing else", async (t) => {
	const root = await tempRoot(t);
	const path = await saveReport(root, 2026, 3, "sales.csv", rows("old report"));
	async function* broken(): AsyncGenerator<string> {
		yield "new rep";
		throw new Error("connection lost");
	}
	await assert.rejects(saveReport(root, 2026, 3, "sales.csv", broken()), /connection lost/);
	assert.equal(await readFile(path, "utf8"), "old report", "the database went away after one row, and the report people had is damaged");
	assert.deepEqual(await readdir(join(root, "2026", "03")), ["sales.csv"], "every failed save leaves a file behind");
});

test("a reader sees the old report until the new one is complete", async (t) => {
	const root = await tempRoot(t);
	const path = await saveReport(root, 2026, 3, "sales.csv", rows("old report"));
	// Windows refuses to replace a file that somebody has open. There the number of the file tells whether it is a new one.
	const windows = process.platform === "win32";
	const { ino } = await stat(path, { bigint: true });
	const reader = windows ? undefined : await open(path);
	try {
		let during = "";
		async function* slow(): AsyncGenerator<string> {
			yield "new ";
			during = await readFile(path, "utf8");
			yield "report";
		}
		await saveReport(root, 2026, 3, "sales.csv", slow());
		assert.equal(during, "old report", "someone who opened the report during the save");
		assert.equal(await readFile(path, "utf8"), "new report");
		const message = "the file was rewritten under someone who already had it open";
		if (reader !== undefined) assert.equal(await reader.readFile("utf8"), "old report", message);
		else assert.notEqual((await stat(path, { bigint: true })).ino, ino, message);
	} finally {
		await reader?.close();
	}
});

test("the unfinished file is in the report's own folder", async (t) => {
	const root = await tempRoot(t);
	const elsewhere = await tempRoot(t);
	// os.tmpdir() reads these each time it is called.
	const saved = { TMPDIR: process.env.TMPDIR, TMP: process.env.TMP, TEMP: process.env.TEMP };
	Object.assign(process.env, { TMPDIR: elsewhere, TMP: elsewhere, TEMP: elsewhere });
	let during: string[][] = [];
	async function* slow(): AsyncGenerator<string> {
		yield "new ";
		during = await Promise.all([elsewhere, root, join(root, "2026")].map((dir) => readdir(dir)));
		yield "report";
	}
	try {
		await saveReport(root, 2026, 3, "sales.csv", slow());
	} finally {
		for (const [name, value] of Object.entries(saved)) {
			if (value === undefined) delete process.env[name];
			else process.env[name] = value;
		}
	}
	assert.deepEqual(during[0], [], "during the save there was a file in the system's temporary folder, which can be on another disk");
	assert.deepEqual(during.slice(1), [["2026"], ["03"]], "during the save, root/ and root/2026/ should hold only the folder of the report");
});

test("two saves of one report at the same time do not mix", async (t) => {
	const root = await tempRoot(t);
	const started = [Promise.withResolvers<void>(), Promise.withResolvers<void>()] as const;
	const finish = [Promise.withResolvers<void>(), Promise.withResolvers<void>()] as const;
	async function* gated(i: 0 | 1, text: string): AsyncGenerator<string> {
		yield text;
		started[i].resolve();
		await finish[i].promise;
		yield text;
	}
	const saves = [
		saveReport(root, 2026, 3, "sales.csv", gated(0, "first ")),
		saveReport(root, 2026, 3, "sales.csv", gated(1, "second ")),
	] as const;
	const settled = Promise.allSettled(saves);
	await Promise.race([Promise.all(started.map((s) => s.promise)), settled]);
	finish[0].resolve();
	await saves[0].catch(() => undefined);
	const path = join(root, "2026", "03", "sales.csv");
	const afterFirst = await readFile(path, "utf8").catch(String);
	finish[1].resolve();
	const failed = (await settled).flatMap((s) => (s.status === "rejected" ? [String(s.reason)] : []));
	assert.deepEqual(failed, [], "one save failed because of the other");
	assert.equal(afterFirst, "first first ", "the first save is done, and the second is still writing");
	assert.equal(await readFile(path, "utf8"), "second second ");
});

test("saving a report does not block the process", async (t) => {
	const root = await tempRoot(t);
	const names = Object.entries(fs).flatMap(([name, value]) =>
		name.endsWith("Sync") && typeof value === "function" ? [name as "mkdirSync"] : [],
	);
	const spies = names.map((name) => ({ name, mock: t.mock.method(fs, name).mock }));
	syncBuiltinESMExports();
	try {
		await saveReport(root, 2026, 3, "sales.csv", rows("a"));
	} finally {
		for (const spy of spies) spy.mock.restore();
		syncBuiltinESMExports();
	}
	const blocking = spies.filter((spy) => spy.mock.callCount() > 0).map((spy) => spy.name);
	assert.deepEqual(blocking, [], "these calls made every other request wait for the disk");
});
