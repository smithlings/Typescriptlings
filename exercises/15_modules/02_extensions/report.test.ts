import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { cp, mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import { totalLine } from "./jobs/nightly/total.ts";
import { table } from "./report.ts";

test("rows are aligned under a heading", () => {
	assert.equal(
		table([
			["GET", 120],
			["POST", 7],
		]),
		"METHOD    REQUESTS\nGET       120\nPOST      7",
	);
});

test("the nightly job formats the total", () => {
	assert.equal(totalLine([1250, 2000]), "billed $32.50");
});

test("total.ts still loads after it moves to another folder", async (t) => {
	const app = await mkdtemp(join(tmpdir(), "typescriptlings-move-"));
	t.after(() => rm(app, { recursive: true, force: true }));
	for (const f of ["package.json", "lib"]) await cp(join(import.meta.dirname, f), join(app, f), { recursive: true });
	await cp(join(import.meta.dirname, "jobs", "nightly", "total.ts"), join(app, "billing", "total.ts"));
	let moved: { totalLine: typeof totalLine };
	try {
		moved = await import(pathToFileURL(join(app, "billing", "total.ts")).href);
	} catch (err) {
		assert.fail(`total.ts was moved from jobs/nightly/ to billing/ and does not load there: ${String(err).split("\n")[0]}`);
	}
	assert.equal(moved.totalLine([500]), "billed $5.00");
});

// The answers are stored as hashes so they are not in the repo in plain text.
const RULES = [
	["./format", "2364e83ebeaf5a99250a21ef8fcf972bd1eb9527c0f1582abe9f24d6a414d116"],
	["./columns", "1a11dbfae8c7ca467525a2e6b3d44c84c79c7d7a9700e31610c7eb3d0198d7e5"],
	["@/lib/money.ts", "1cf19e3a22712ecfb4f7154dcbe991ed2f154986e2632ff9dafaf7395a9bacd9"],
] as const;

test("ANSWER names the rule each import broke", async () => {
	const lines = (await readFile(join(import.meta.dirname, "ANSWER"), "utf8")).split("\n");
	for (const [specifier, hash] of RULES) {
		const command = specifier.startsWith("@") ? "node jobs/nightly/total.ts" : "node report.ts";
		const line = lines.find((l) => l.startsWith(`${specifier}:`));
		assert.ok(line !== undefined, `ANSWER has no line that starts with ${specifier}:`);
		const letter = line
			.slice(specifier.length + 1)
			.trim()
			.toLowerCase();
		assert.match(letter, /^[a-e]$/, `ANSWER needs one letter from a to e after ${specifier}: and has ${JSON.stringify(letter)}`);
		const right = createHash("sha256").update(`${specifier} ${letter}`).digest("hex") === hash;
		assert.ok(
			right,
			`rule ${letter} is not what stopped the import of "${specifier}"; put that import back, run \`${command}\` in this folder and read the error`,
		);
	}
});
