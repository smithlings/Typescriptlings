import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";

const TSC = join(dirname(createRequire(import.meta.url).resolve("typescript/package.json")), "bin", "tsc");

/** Writes the files into an empty directory and returns the errors that tsc finds, such as "main.ts TS2322". */
function errors(files: Record<string, string>, ...args: string[]): string[] {
	// tsc looks at the full name, and the temporary folder on Windows can have a short one.
	const dir = realpathSync.native(mkdtempSync(join(tmpdir(), "planetarium-")));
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

const CONFIG = `
{
	"compilerOptions": {
		"strict": true,
		"noEmit": true,
		"skipLibCheck": true
	}
}
`;
const files = (config: string): Record<string, string> => ({
	"tsconfig.json": config,
	"node_modules/projector/package.json": '{ "name": "projector", "version": "2.0.0", "types": "index.d.ts" }',
	"node_modules/projector/index.d.ts": "export function turn(degrees: number): void;\nexport function show(star: Star): void;\n",
	"main.ts": 'import { show, turn } from "projector";\nturn("north");\nshow(42);\n',
	"own.d.ts": "declare const dome: Missing;\n",
});

test("a wrong call in our own file is still an error", () => {
	assert.deepEqual(errors(files(CONFIG)), ["main.ts TS2345"]);
});

test("without the option, the errors of the .d.ts files come on top", () => {
	const all = errors(files(CONFIG.replace('"skipLibCheck": true', '"skipLibCheck": false')));
	assert.deepEqual(all.sort(), ["main.ts TS2345", "node_modules/projector/index.d.ts TS2304", "own.d.ts TS2304"]);
});
