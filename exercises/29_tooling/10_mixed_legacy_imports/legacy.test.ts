import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { findLegacyImports } from "./legacy.ts";

const HERE = import.meta.dirname;
const files = readdirSync(join(HERE, "corpus"))
	.filter((f) => f.endsWith(".mts"))
	.sort()
	.map((f) => `corpus/${f}`);
const inputs = files.map((file) => ({ file, text: readFileSync(join(HERE, file), "utf8") }));

// The runtime uses planted in corpus/, as file:line.
const WANTED = ["corpus/checkout.mts:1", "corpus/index.mts:2", "corpus/reports.mts:1", "corpus/reports.mts:9"];

const lineOf = (where: string): string => {
	const [file, line] = where.split(":");
	return (inputs.find((i) => i.file === file)?.text.split("\n")[Number(line) - 1] ?? "").trim();
};

test("every runtime use of legacy-money.ts is found, and nothing else", () => {
	const got = findLegacyImports(inputs).map((f) => `${f.file}:${f.line}`);
	const problems = [
		...WANTED.filter((w) => !got.includes(w)).map((w) => `missed ${w}: ${lineOf(w)}`),
		...got
			.filter((g) => !WANTED.includes(g))
			.map((g) => `reported ${g}, but no runtime use of legacy-money.ts starts on that line: ${lineOf(g)}`),
	];
	assert.deepEqual(problems, []);
});

test("as a pre-commit check, the script fails on corpus/ and passes on clean files", () => {
	const bad = spawnSync(process.execPath, ["legacy.ts", ...files], { cwd: HERE, encoding: "utf8" });
	assert.equal(bad.status, 1, `exit code ${bad.status} on corpus/, want 1\n${bad.stderr}`);
	assert.deepEqual(bad.stdout.trim().split("\n").sort(), WANTED);
	const good = spawnSync(process.execPath, ["legacy.ts", "legacy.test.ts"], { cwd: HERE, encoding: "utf8" });
	assert.equal(good.status, 0, `exit code ${good.status} on a file that only mentions legacy-money.ts in strings, want 0\n${good.stdout}`);
});
