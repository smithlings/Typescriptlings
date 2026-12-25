import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { test } from "node:test";

const TSC = join(dirname(createRequire(import.meta.url).resolve("typescript/package.json")), "bin", "tsc");
const CLOCK = readFileSync(join(import.meta.dirname, "clock.js"), "utf8");
const CONFIG = `
{
	"compilerOptions": {
		"strict": true,
		"checkJs": true,
		"noEmit": true,
		"target": "es2020"
	}
}
`;

/** Runs tsc in a folder with the config and clock.js. Returns what it prints, and the text of each file afterwards. */
function run(config: string, clock = CLOCK): { output: string; files: Record<string, string> } {
	// tsc looks at the full name, and the temporary folder on Windows can have a short one.
	const dir = realpathSync.native(mkdtempSync(join(tmpdir(), "planetarium-")));
	try {
		writeFileSync(join(dir, "tsconfig.json"), config);
		writeFileSync(join(dir, "clock.js"), clock);
		const { stdout, stderr } = spawnSync(process.execPath, [TSC, "--pretty", "false"], { cwd: dir, encoding: "utf8" });
		const names = readdirSync(dir, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile());
		const files = names.map(({ parentPath, name }) => {
			const path = join(parentPath, name);
			return [relative(dir, path).replaceAll("\\", "/"), readFileSync(path, "utf8")];
		});
		return { output: stdout + stderr, files: Object.fromEntries(files) };
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
}

test("the type check passes, and the text for the tablet is the same as before", () => {
	assert.deepEqual(run(CONFIG), { output: "", files: { "tsconfig.json": CONFIG, "clock.js": CLOCK } });
	assert.match(CLOCK, /\?\?=/);
});

test("the tests pass in Node, with the line that stops the tablet", () => {
	const nextShow = new Function(`${CLOCK}\nreturn nextShow;`)() as (from: string, title?: string) => string;
	assert.equal(nextShow("19:30", "Mars"), "19:30 Mars");
	assert.equal(nextShow("21:00"), "21:00 A surprise");
});

test("where tsc writes a file, the option does its work", () => {
	const writing = CONFIG.replace('"noEmit": true', '"outDir": "sent"');
	const old = run(writing);
	assert.equal(old.output, "");
	assert.doesNotMatch(old.files["sent/clock.js"] ?? "??=", /\?\?=/);
	assert.match(run(writing.replace("es2020", "esnext")).files["sent/clock.js"] ?? "", /\?\?=/);
});

test("the check accepts the operator for an older target too", () => {
	assert.equal(run(CONFIG.replace("es2020", "es2015")).output, "");
});

test("a function that the browser does not have is not added", () => {
	const clock = CLOCK.replace("`${from} ${title}`", '`${from} ${title}`.replaceAll(" ", "_")');
	assert.notEqual(clock, CLOCK);
	const { output, files } = run(CONFIG.replace('"noEmit": true', '"outDir": "sent"'), clock);
	assert.match(output, /TS2550/);
	assert.match(files["sent/clock.js"] ?? "", /\.replaceAll\(/);
});
