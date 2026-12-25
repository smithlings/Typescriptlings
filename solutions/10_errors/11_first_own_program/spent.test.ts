// Starts the program whose folder is in WHERE and looks at what it prints. It does not read the
// code. BRIEF.md says what the program does and how to begin.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { after, test } from "node:test";

/** The first line of WHERE that is no comment. */
const line = readFileSync(join(import.meta.dirname, "WHERE"), "utf8")
	.split("\n")
	.map((l) => l.trim())
	.find((l) => l !== "" && !l.startsWith("//"));
const folder = resolve(import.meta.dirname, line ?? "");

function problem(): string | undefined {
	if (line === undefined) return "WHERE does not name the folder of your program yet. BRIEF.md says how to begin.";
	if (!existsSync(folder)) return `WHERE names the folder ${line}, and there is none. Write its path in full, as pwd prints it.`;
	if (!statSync(folder).isDirectory()) return `WHERE names a file, ${line}. Write the folder that it is in: ${dirname(folder)}`;
	if (!existsSync(join(folder, "package.json"))) return `There is no package.json in ${folder}. Step 2 in BRIEF.md has one.`;
	return undefined;
}

const missing = problem();
if (missing !== undefined) test("WHERE names the folder of a program", () => assert.fail(missing));
/** False until the list from the brief is right. The other checks wait for it, so that a new program gets one message and not six. */
let begun = false;
/** Like test, but only once there is a program that can do the list from the brief. */
function check(title: string, run: () => void): void {
	if (missing === undefined) test(title, (t) => (begun ? run() : t.skip("the list from the brief comes first")));
}

const tmp = mkdtempSync(join(tmpdir(), "spent-"));
after(() => rmSync(tmp, { recursive: true, force: true, maxRetries: 5 }));

const ENDLESS = "Your program still ran after 10 seconds and was stopped. Look for a loop that never ends.";
/** Set after the first time, so that nobody waits for each test. */
let endless = false;

/** Starts the program in a folder with a list, and says everything that a person would see. */
function start(list: string, args: readonly string[] = ["list.txt"]) {
	writeFileSync(join(tmp, "list.txt"), list);
	if (endless) assert.fail(ENDLESS);
	const { status, stdout, stderr, error } = spawnSync(process.execPath, [folder, ...args], { cwd: tmp, encoding: "utf8", timeout: 10_000 });
	endless = error !== undefined && "code" in error && error.code === "ETIMEDOUT";
	if (endless) assert.fail(ENDLESS);
	if (/Cannot find (module|package)/.test(stderr))
		assert.fail(`Node did not find a file of your program. Look at main in package.json, and at your imports:\n${stderr}`);
	// In quotes, the spaces and returns at the ends of the lines can be seen.
	const shown = /[ \r](\n|$)/.test(list) ? JSON.stringify(list) : list;
	const seen = `The list:\n${shown}\n\nstdout:\n${stdout}\nstderr:\n${stderr}\nexit code: ${status}`;
	const lines = stdout
		.split("\n")
		.map((l) => l.trim())
		.filter((l) => l !== "");
	return { status, stdout, stderr, lines, seen };
}

/** The program adds up a list, and prints these lines. */
function adds(list: string, want: readonly string[]): void {
	const { status, lines, seen } = start(list);
	assert.deepEqual(lines, want, seen);
	assert.equal(status, 0, `all went well, so the exit code should be 0\n${seen}`);
}

/** The program gives up, with a reason that has this in it. */
function refuses(list: string, args: readonly string[], inReason: RegExp, what: string): void {
	const { status, stdout, stderr, seen } = start(list, args);
	assert.ok(!/^\s+at .*:\d+:\d+\)?$/m.test(stderr), `want a reason for a person, and this is a stack trace\n${seen}`);
	assert.notEqual(stderr.trim(), "", `there is no reason on stderr\n${seen}`);
	assert.match(stderr, inReason, `the reason should have ${what} in it\n${seen}`);
	assert.equal(stdout, "", `something went wrong, so stdout should be empty\n${seen}`);
	assert.notEqual(status, 0, `something went wrong, and the exit code says that all is well\n${seen}`);
}

if (missing === undefined)
	test("the list from the brief is added up", () => {
		adds("12.50 food\n3.20 coffee\n48 train\n\n4.80 coffee\n22.00 birthday present\n", [
			"48.00 train",
			"22.00 birthday present",
			"12.50 food",
			"8.00 coffee",
			"90.50 total",
		]);
		begun = true;
	});

check("sums are exact, and the largest number comes first", () => {
	adds("0.10 stamps\n9 bread\n0.20 stamps\n1200 rent\n0.10 stamps\n110.05 shoes\n", [
		"1200.00 rent",
		"110.05 shoes",
		"9.00 bread",
		"0.40 stamps",
		"1319.45 total",
	]);
	adds("0.3 tea\n-0.10 tea\n-0.20 tea\n5 bread\n", ["5.00 bread", "0.00 tea", "5.00 total"]);
});

check("money that came back counts, and an empty file is a total of 0.00", () => {
	adds("20 shoes\n3.2 tea\n-20.00 shoes\n-4.5 deposit\n", ["3.20 tea", "0.00 shoes", "-4.50 deposit", "-1.30 total"]);
	adds("", ["0.00 total"]);
	adds("\n\n", ["0.00 total"]);
});

check("empty lines and spaces around a line do not count", () => {
	adds("\n  2 tea \r\n\r\n1.50 tea\r\n   \n5 ice cream", ["5.00 ice cream", "3.50 tea", "8.50 total"]);
});

check("without a file, or with two, the program says so", () => {
	refuses("1 tea\n", [], /./, "something");
	refuses("1 tea\n", ["list.txt", "list.txt"], /./, "something");
});

check("a file that does not exist is named", () => {
	refuses("1 tea\n", ["april.txt"], /april\.txt/, "the name april.txt");
});

check("a line that cannot be read is named by its number, and nothing is added up", () => {
	for (const bad of ["12,50 food", "food", "4.80", "ten food", "12.345 food", "1e3 food", "0x10 food", "Infinity food", "- food"]) {
		refuses(`1 tea\n\n2 bread\n${bad}\n3 tea\n`, ["list.txt"], /(?<!\d)4(?!\d)/, "the line number 4");
	}
});
