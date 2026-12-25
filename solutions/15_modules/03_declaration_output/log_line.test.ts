import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { BLANK, type LEVELS, MAX_BYTES, parseLine } from "./log_line.ts";

const TSC = join(fileURLToPath(import.meta.resolve("typescript/package.json")), "..", "bin", "tsc");

/** true when both types are the same, and otherwise a type that shows the two. */
type Same<Got, Want> = (<T>() => T extends Got ? 1 : 2) extends <T>() => T extends Want ? 1 : 2 ? true : { got: Got; want: Want };

test("a line is split into its time, level and message", () => {
	const line = parseLine("2026-03-01T09:00:00Z warn disk almost full");
	assert.equal(line.at, "2026-03-01T09:00:00Z");
	assert.equal(line.level, "warn");
	assert.equal(line.message, "disk almost full");
	assert.equal(parseLine("2026-03-01T09:00:00Z loud hello").level, undefined, "loud is not a level");
	assert.equal(BLANK.message, "");
	assert.equal(MAX_BYTES, 8192);
});

test("the types promise what users may rely on", () => {
	const line = parseLine("2026-03-01T09:00:00Z warn disk almost full");
	const level: (typeof LEVELS)[number] | undefined = line.level;
	const texts: string[] = [line.at, line.message, BLANK.at];
	const max: number = MAX_BYTES;
	void [level, texts, max];
	// @ts-expect-error: a level is one of LEVELS, not any text
	line.level = "loud";
	// @ts-expect-error: at is text, not a number
	line.at = 5;
	// @ts-expect-error: MAX_BYTES is a number, not text
	const text: string = MAX_BYTES;
	void text;
});

test("the types have the three promised fields and no more", () => {
	const line: Same<keyof ReturnType<typeof parseLine>, "at" | "level" | "message"> = true;
	const blank: Same<keyof typeof BLANK, "at" | "level" | "message"> = true;
	void [line, blank];
});

test("the compiler can write log_line.d.ts from log_line.ts alone", async (t) => {
	const out = await mkdtemp(join(tmpdir(), "typescriptlings-dts-"));
	t.after(() => rm(out, { recursive: true, force: true }));
	const flags = [
		"--ignoreConfig",
		"--declaration",
		"--emitDeclarationOnly",
		"--isolatedDeclarations",
		"--strict",
		"--target",
		"esnext",
		"--module",
		"nodenext",
	];
	const failed = await promisify(execFile)(process.execPath, [TSC, ...flags, "--outDir", out, "log_line.ts"], {
		cwd: import.meta.dirname,
	}).then(
		() => "",
		(err: { stdout?: string }) => err.stdout ?? String(err),
	);
	const errors = failed.split("\n").filter((l) => l.includes("error TS"));
	assert.equal(failed, "", `these exports do not say what their type is:\n${errors.join("\n")}`);
	assert.match(await readFile(join(out, "log_line.d.ts"), "utf8"), /parseLine/);
});
