import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";

const TSC = join(dirname(createRequire(import.meta.url).resolve("typescript/package.json")), "bin", "tsc");

/** Writes the files into an empty directory and returns the errors that tsc finds, such as "main.ts TS2322". */
function errors(files: Record<string, string>, ...args: string[]): string[] {
	const dir = mkdtempSync(join(tmpdir(), "planetarium-"));
	try {
		for (const [name, text] of Object.entries(files)) {
			mkdirSync(dirname(join(dir, name)), { recursive: true });
			writeFileSync(join(dir, name), text);
		}
		execFileSync(process.execPath, [TSC, "--pretty", "false", ...args], { cwd: dir, encoding: "utf8", stdio: "pipe" });
		return [];
	} catch (error) {
		const { stdout } = error as { stdout: string };
		return Array.from(stdout.matchAll(/^(.+?)\(\d+,\d+\): error (TS\d+)/gm), (m) => `${m[1]} ${m[2]}`);
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
}

const CONFIGS = `
// tsconfig.json
{
	"compilerOptions": { "strict": true, "noEmit": true },
	"exclude": ["old"]
}

// old/tsconfig.json
{
	"extends": "../tsconfig.json",
	"compilerOptions": { "strict": false },
	"include": ["."],
	"exclude": []
}
`;
const [root = "", old = ""] = CONFIGS.split("// old/tsconfig.json");
const OLD = "export function star(name) {\n\treturn name;\n}\n";
const files = (main: string): Record<string, string> => ({ "tsconfig.json": root, "old/tsconfig.json": old, "old/star.ts": OLD, "main.ts": main });

test("fine: no new file imports from old/", () => {
	const alone = files("export const title: string = 'Mars';\n");
	assert.deepEqual(errors(alone), []);
	assert.deepEqual(errors(alone, "-p", "old"), []);
	assert.deepEqual(errors(files("export const title = (t) => t;\n")), ["main.ts TS7006"], "the new code is still under strict");
});

test("broken: a new file imports from old/, and the errors come along", () => {
	const joined = files('import { star } from "./old/star.js";\nexport const title: string = star("Mars");\n');
	assert.deepEqual(errors(joined), ["old/star.ts TS7006"]);
	assert.deepEqual(errors(joined, "-p", "old"), []);
});
