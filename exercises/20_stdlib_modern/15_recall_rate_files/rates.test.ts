import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type TestContext, test } from "node:test";
import { currentRates, type Rates } from "./rates.ts";

async function folder(t: TestContext, files: Record<string, string>): Promise<string> {
	const dir = await mkdtemp(join(tmpdir(), "typescriptlings-rates-"));
	t.after(() => rm(dir, { recursive: true, force: true }));
	for (const [name, text] of Object.entries(files)) await writeFile(join(dir, name), text);
	return dir;
}

/** The rates, or a sentence that says what the shop got instead. */
async function shop(dir: string): Promise<Rates | string> {
	try {
		return await currentRates(dir);
	} catch (err) {
		return `the shop has no prices: ${String(err)}`;
	}
}

const good = { "2026-07-12.json": '{"CHF":0.95}', "2026-07-13.json": '{"CHF":0.94,"DKK":7.46}' };

test("the newest file counts", async (t) => {
	const dir = await folder(t, { "2026-07-14.json": '{"CHF":0.93,"DKK":7.47}', ...good, "readme.txt": "written by the evening job" });
	assert.deepEqual(await shop(dir), { CHF: 0.93, DKK: 7.47 });
});

test("a damaged newest file is passed over", async (t) => {
	for (const text of ['{"CHF":0.93,"DK', "", "null", "{}", "[1,2]", '{"CHF":"0.93"}', '{"CHF":0}', '{"CHF":0.93,"DKK":-1}']) {
		const dir = await folder(t, { ...good, "2026-07-14.json": text });
		assert.deepEqual(await shop(dir), { CHF: 0.94, DKK: 7.46 }, `the newest file held ${JSON.stringify(text)}`);
	}
});

test("a newest file that cannot be read is passed over", async (t) => {
	const dir = await folder(t, good);
	await mkdir(join(dir, "2026-07-14.json"));
	assert.deepEqual(await shop(dir), { CHF: 0.94, DKK: 7.46 });
});

test("three damaged evenings in a row are no trouble either", async (t) => {
	const dir = await folder(t, { ...good, "2026-07-14.json": "{", "2026-07-15.json": "", "2026-07-16.json": '{"CHF":' });
	assert.deepEqual(await shop(dir), { CHF: 0.94, DKK: 7.46 });
});

test("without a file in order the error names the folder and the last failure", async (t) => {
	const dir = await folder(t, { "2026-07-13.json": "{}", "2026-07-14.json": "{" });
	const err = await currentRates(dir).then(
		(rates) => assert.fail(`no file is in order, and the shop got ${JSON.stringify(rates)}`),
		(err: unknown) => err,
	);
	assert.ok(Error.isError(err));
	assert.ok(err.message.includes(dir), `the message does not name the folder: ${err.message}`);
	assert.ok(Error.isError(err.cause), "the error has no cause");
	assert.match(err.cause.message, /2026-07-13/, "the last file that was tried is the one from 13 July");
});
