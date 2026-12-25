// Unit tests for the runner's parsing and counting. Run with:
//   node --test runner/
import assert from "node:assert/strict";
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { existsSync } from "node:fs";
import { cp, link, mkdir, mkdtemp, readdir, readFile, realpath, rm, symlink, utimes, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { setTimeout as pause } from "node:timers/promises";
import { pathToFileURL } from "node:url";
import { firstFailures, test as runTests, testTimeout, tidy } from "./check.ts";
import { parseRecord, pick, ready, relabel, showVersions, status } from "./choose.ts";
import { chaptersIn, deadPaths } from "./deadpaths.ts";
import { codeOnly, compareFiles, diff } from "./diff.ts";
import { doneProblems, doneWhen, header, headerProblems, importedNames, mentions } from "./done.ts";
import { compilesWith } from "./grade.ts";
import { hintProblems } from "./hints.ts";
import { dropNested, findName, hasMarker, MARKER, programDir, ROOT } from "./paths.ts";
import { designOf } from "./sound.ts";
import {
	costLine,
	failureNote,
	openingComment,
	reachedStage,
	SHORT_NOTE,
	shownNote,
	skippedStages,
	stageCount,
	stageOf,
	stageProblems,
	testsUpTo,
} from "./stages.ts";
import { block, keyed, lines, SUBMIT, sections, unanswered } from "./text.ts";
import { stageRuns } from "./verify.ts";
import { claimOf, notHere, onlySkipped, wrongReason } from "./wrong.ts";

const tmp = await mkdtemp(join(tmpdir(), "typescriptlings-runner-"));
after(() => rm(tmp, { recursive: true, force: true }));

async function fixture(name: string, files: Record<string, string>): Promise<string> {
	const dir = join(tmp, name);
	await mkdir(dir, { recursive: true });
	for (const [f, text] of Object.entries(files)) await writeFile(join(dir, f), text);
	return dir;
}

const predict = (answer: string, ready: string): string =>
	`# Predict before you run\n\nRead x.ts.\n\n## What does it print?\n\n${answer}\n\n## ${SUBMIT}\n\n${ready}\n`;

test("lines accepts CRLF and drops one trailing newline", () => {
	assert.deepEqual(lines("a\r\nb\r\n"), ["a", "b"]);
	assert.deepEqual(lines("a\n\nb"), ["a", "", "b"]);
	assert.deepEqual(lines(""), []);
});

test("a block keeps the indentation of its first line", () => {
	assert.equal(block("\n   \n\t\n    a\n  b\n\n  \n"), "    a\n  b");
	assert.equal(block("a\n    b"), "a\n    b");
	for (const empty of ["", " ", "\n  \n"]) assert.equal(block(empty), "");
	assert.equal(keyed(["cost: 2 minutes", "", "    1", "    2", ""], ["cost"]).text, "    1\n    2");
	assert.equal(keyed(["cost: 2 minutes", "Explanation:", "    1"], ["cost"]).text, "    1");
	assert.deepEqual(unanswered(`## Q\n\n    a\n\n## ${SUBMIT}\n\n  yes\n`), []);
});

test("sections splits on ## and trims the lines around answers", () => {
	assert.deepEqual(sections("intro\n## Q1\n\n  one  \n## Q2\r\n"), [
		{ question: "Q1", answer: "  one" },
		{ question: "Q2", answer: "" },
	]);
});

test("PREDICT.md is open until every question is answered and the last says yes", () => {
	assert.deepEqual(unanswered(predict("", "")), ["What does it print?", SUBMIT]);
	assert.deepEqual(unanswered(predict("42", "")), [SUBMIT]);
	for (const no of ["not yet", "not yet, yes tomorrow"]) assert.deepEqual(unanswered(predict("42", no)), [SUBMIT]);
	assert.deepEqual(unanswered(predict("42", "Yes.")), []);
	assert.deepEqual(unanswered(predict("42", "yes").replaceAll("\n", "\r\n")), []);
	assert.deepEqual(unanswered("no sections"), [SUBMIT]);
});

test("a file that both versions share is shown once", () => {
	const map = (files: Record<string, string>) => new Map(Object.entries(files));
	const a = map({ "hall.ts": "hall\n", "kit.ts": "kit a\n", "store.ts": "store\n" });
	const b = map({ "extra.ts": "extra\n", "hall.ts": "hall\n", "kit.ts": "kit b\n", "store.ts": "store\n" });
	const mine = map({ "hall.ts": "hall\n", "kit.ts": "kit a\n", "store.ts": "changed\n" });
	assert.equal(
		showVersions(a, b, mine, "exercises/x").join("\n"),
		"\n=== The same in A and B\n\n--- hall.ts (the same as yours in exercises/x)\n\n--- store.ts\nstore\n" +
			"\n=== A\n\n--- kit.ts\nkit a\n" +
			"\n=== B\n\n--- extra.ts (only in B)\nextra\n\n--- kit.ts\nkit b",
	);
	assert.match(showVersions(b, a, mine, "exercises/x").join("\n"), /--- extra\.ts \(only in A\)\n/);
	const [one, two] = [map({ "a.ts": "1\n" }), map({ "a.ts": "2\n" })];
	assert.equal(showVersions(one, two, one, "exercises/x").join("\n"), "\n=== A\n\n--- a.ts\n1\n\n=== B\n\n--- a.ts\n2", "nothing shared");
});

test("CHOOSE.md needs an answer starting with A or B", () => {
	const doc = (first: string): string => `# Choose\n\n## Which, A or B?\n\n${first}\n\n## Why?\n\nbecause\n\n## ${SUBMIT}\n\nyes\n`;
	assert.equal(pick("B, because"), "B");
	assert.equal(pick("a."), "A");
	assert.equal(pick("Both"), "");
	assert.ok(ready(status(doc("A: smaller"))));
	assert.ok(!ready(status(doc("neither"))));
	assert.ok(status(doc("neither")).badPick);
	assert.ok(!ready(status(doc(""))));
});

test("choice records keep the order and the first answers", () => {
	const r = parseRecord("order: ba\n## Which?\n\nA\n");
	assert.deepEqual(r.order, ["b", "a"]);
	assert.equal(sections(r.first)[0]?.answer, "A");
	assert.throws(() => parseRecord("garbage\n"));
	assert.equal(relabel("{a} is short, {b} is long", ["b", "a"]), "B is short, A is long");
	assert.equal(relabel("{a} is short, {b} is long", ["a", "b"]), "A is short, B is long");
});

test("HINTS.md needs 2 to 4 sections with text", () => {
	const hints = (n: number): string => `Hints.\n\n${Array.from({ length: n }, (_, i) => `## Hint ${i}\n\ntext\n`).join("\n")}`;
	assert.deepEqual(hintProblems(hints(2)), []);
	assert.deepEqual(hintProblems(hints(4)), []);
	assert.equal(hintProblems(hints(1)).length, 1);
	assert.equal(hintProblems(hints(5)).length, 1);
	assert.deepEqual(hintProblems("## a\n\n## b\n\ntext\n"), ['hint "a" is empty']);
	assert.deepEqual(hintProblems(undefined), ["no HINTS.md"]);
});

test("importedNames reads named imports from the exercise's own modules only", () => {
	const src = `import assert from "node:assert/strict";
import { test } from "node:test";
import { describe as d, type Payment } from "./pay.ts";
import type { Card } from "../shared/card.ts";
import { z } from "zod";`;
	// "../" leaves the exercise (the mutant grader, a chapter kit), so it is not counted.
	assert.deepEqual(importedNames(src), ["describe", "Payment"]);
});

test("doneWhen collects the paragraph and mentions needs backticks", () => {
	const src =
		"// I AM NOT DONE\n\n// Idea.\n//\n// Done when: `describe` returns a sentence\n// for every `Payment`.\n//\n// not this `Other`\nexport {};\n";
	const text = doneWhen(src);
	assert.match(text, /describe/);
	assert.match(text, /Payment/);
	assert.doesNotMatch(text, /Other/);
	assert.ok(mentions(text, "Payment"));
	assert.ok(!mentions("Done when: Payment works", "Payment"));
	assert.ok(!mentions("`Payments`", "Payment"));
});

test("doneProblems lists imported names missing from Done when:", async () => {
	const dir = await fixture("done", {
		"pay.ts": "// Done when: `describe` works.\r\nexport const describe = 1;\nexport const total = 2;\n",
		"pay.test.ts": 'import { describe, total } from "./pay.ts";\n',
	});
	assert.deepEqual(await doneProblems(dir), ["`Done when:` does not name `total`"]);
	const none = await fixture("done-none", { "x.ts": "export {};\n", "x.test.ts": "" });
	assert.deepEqual(await doneProblems(none), ["no `Done when:` paragraph"]);
});

test("header drops the marker line and its blank line", () => {
	const ex = "// I AM NOT DONE\n\n// Idea.\n// Done when: ok.\nexport {};\n";
	const sol = "// Idea.\r\n// Done when: ok.\r\nexport {};\r\n";
	assert.equal(header(ex), "// Idea.\n// Done when: ok.");
	assert.equal(header(ex), header(sol));
});

test("headerProblems compares marked files with the solution", async () => {
	const ex = await fixture("hdr/ex", { "a.ts": "// I AM NOT DONE\n\n// Idea.\nexport {};\n", "a.test.ts": "" });
	const same = await fixture("hdr/same", { "a.ts": "// Idea.\nexport const solved = 1;\n" });
	const other = await fixture("hdr/other", { "a.ts": "// Idea, reworded.\nexport {};\n" });
	assert.deepEqual(await headerProblems(ex, same), []);
	assert.equal((await headerProblems(ex, other)).length, 1);
});

test("the cost line prints no number the runner does not know", () => {
	const files = (o: Record<string, string>): Map<string, string> => new Map(Object.entries(o));
	const one = files({ "a.ts": "x\n", "given.ts": "g\n" });
	const two = files({ "a.ts": "x\ny\n", "given.ts": "g\n" });
	const refA = files({ "a.ts": "x\n", "given.ts": "g\ng\n" });
	const refB = files({ "a.ts": "x\nz\nz\n" });
	const none = files({});
	assert.equal(
		costLine(1, none, one, none, refA),
		"stage 1: no numbers, because it is the starting point. Each later stage is compared with the one before it.",
	);
	const mine = "you changed +1 -0 lines in 1 file.";
	assert.equal(
		costLine(2, one, two, refA, refB),
		`stage 2: ${mine} The reference changed +2 -0 lines in 1 file.`,
		"a file the reference lacks",
	);
	assert.equal(costLine(2, one, one, refB, refB), "stage 2: your code passed it without a change. The reference changed nothing.");
	assert.equal(costLine(3, one, two, refB, none), `stage 3: ${mine} There is no reference to compare with.`);
	assert.equal(costLine(3, one, two, none, refB), `stage 3: ${mine} There is no reference to compare with.`);
	const added = files({ "a.ts": "x\nz\nz\n", "b.ts": "n\n" });
	assert.equal(costLine(2, one, two, refB, added), `stage 2: ${mine} The reference changed +1 -0 lines in 1 file.`, "a new file");
});

test("a stage opens with its comment, and a long one is printed once", async () => {
	const text =
		'import x from "y";\n\n// A helper.\nconst a = 1;\n\n// Stage 2: add b.\n//\n// Keep a.\nconst c = 1;\n\ntest("t", () => {});\n';
	assert.equal(openingComment(text, 2), "Stage 2: add b.\n\nKeep a.");
	assert.equal(openingComment(text, 3), "");
	assert.equal(openingComment('test("t", () => {});\n// Stage 2: too late.\n', 2), "");

	const dir = await fixture("stage-note", {
		"x.stage2.test.ts": text,
		"x.stage3.test.ts": `// Stage 3.\n${"// more\n".repeat(SHORT_NOTE)}`,
	});
	const tests = ["x.stage2.test.ts", "x.stage3.test.ts"];
	for (const opened of [true, false]) assert.match(await shownNote(dir, tests, 2, opened), /^Stage 2: add b/);
	assert.equal((await shownNote(dir, tests, 3, true)).split("more").length - 1, SHORT_NOTE);
	assert.match(await shownNote(dir, tests, 3, false), /^What stage 3 asks for is in the opening comment of .*x\.stage3\.test\.ts\.$/);
});

test("work on a later stage that breaks an earlier one keeps the later task in sight", async () => {
	const dir = await fixture("stage-broke", {
		"x.stage2.test.ts": "// Stage 2: add b.\n",
		"x.stage3.test.ts": `// Stage 3.\n${"// more\n".repeat(SHORT_NOTE)}`,
	});
	const tests = ["x.test.ts", "x.stage2.test.ts", "x.stage3.test.ts"];
	const reached = (passed: number) => reachedStage(dir, 3, async (_, n) => n <= passed);
	assert.deepEqual(await Promise.all([0, 1, 2, 3].map(reached)), [1, 2, 3, 3]);
	assert.equal(await failureNote(dir, tests, 1, 1, false), "");
	assert.equal(await failureNote(dir, tests, 2, 2, true), "Stage 2: add b.");
	assert.equal(
		await failureNote(dir, tests, 1, 2, false),
		"Stage 1 passed earlier and fails now. Earlier stages must keep passing.\nYou have reached stage 2, and its task still stands:\n\nStage 2: add b.",
	);
	const long = await failureNote(dir, tests, 1, 3, false);
	assert.match(long, /reached stage 3.*\n\nWhat stage 3 asks for is in the opening comment of .*x\.stage3\.test\.ts\.$/s);
	assert.doesNotMatch(long, /more/);
});

test("verify stages wants instructions and references that can be compared", async () => {
	const dir = await fixture("staged", {
		"a.ts": "1;\n",
		"given.ts": "1;\n",
		"x.test.ts": "",
		"x.stage2.test.ts": "// Stage 2.\n",
		"x.stage3.test.ts": "// Stage 3.\n",
	});
	const sol = join(tmp, "staged-solution");
	for (const n of [1, 2, 3]) await fixture(`staged-solution/reference/stage${n}`, { "a.ts": "1;\n" });
	assert.deepEqual(await stageProblems(dir, sol), [], "a given file that no stage copies is fine");

	await writeFile(join(dir, "x.stage2.test.ts"), "// A helper.\n");
	await fixture("staged-solution/reference/stage2", { "given.ts": "1;\n", "new.ts": "1;\n" });
	const got = await stageProblems(dir, sol);
	const want = [
		"x.stage2.test.ts has no opening comment",
		"reference/stage1 lacks given.ts",
		"reference/stage3 lacks given.ts",
		"reference/stage3 lacks new.ts",
	];
	assert.equal(got.length, want.length, got.join("\n"));
	for (const [i, w] of want.entries()) assert.ok(got[i]!.startsWith(w), got[i]);
	await rm(join(sol, "reference", "stage3"), { recursive: true });
	assert.match((await stageProblems(dir, sol)).at(-1)!, /^reference\/stage3 has no code/);
});

test("verify stages runs each reference the way a learner does", async () => {
	const head = 'import assert from "node:assert/strict";\nimport { test } from "node:test";\nimport * as learner from "./a.ts";\n';
	const dir = await fixture("stage-runs/exercises/01_x/01_y", {
		"a.ts": "export const one = 0;\n",
		"a.test.ts": `${head}test("one", () => assert.equal(learner.one, 1));\n`,
		// The code of stage 1 has no `two`, so this file does not compile with it.
		"a.stage2.test.ts": `${head}// Stage 2: add two.\ntest("two", () => assert.equal(learner.two, 2));\n`,
	});
	const sol = join(tmp, "stage-runs-solution");
	const reference = (n: number, code: string) => fixture(`stage-runs-solution/reference/stage${n}`, { "a.ts": code });
	await reference(1, "export const one = 1;\n");
	await reference(2, "export const one = 1;\nexport const two = 2;\n");
	assert.deepEqual(await stageRuns(dir, sol), []);

	// A learner has to write ANSWER, so only the solution has it.
	const needs = `${head}import { readFileSync } from "node:fs";\ntest("answer", () => assert.equal(readFileSync(new URL("ANSWER", import.meta.url), "utf8"), "yes"));\ntest("one", () => assert.equal(learner.one, 1));\n`;
	const answered = await fixture("stage-answer/exercises/01_x/01_y", {
		"a.ts": "export const one = 0;\n",
		"a.test.ts": needs,
		"a.stage2.test.ts": `${head}// Stage 2: add two.\ntest("two", () => assert.equal(learner.two, 2));\n`,
	});
	await fixture("stage-runs-solution", { ANSWER: "yes" });
	assert.deepEqual(await stageRuns(answered, sol), []);

	await reference(1, "export const one: string = 1;\n");
	await reference(2, "export const one = 1;\n");
	const [first, second, ...more] = await stageRuns(dir, sol);
	assert.match(first ?? "", /reference\/stage1 does not get past stage 1, it does not type-check/);
	assert.match(second ?? "", /reference\/stage2 does not get past stage 2, it does not type-check[\s\S]*'two'/);
	assert.deepEqual(more, []);

	await reference(1, "export const one = 3;\n");
	await reference(2, "export const one = 1;\nexport const two = 3;\n");
	const failing = await stageRuns(dir, sol);
	assert.deepEqual(
		failing.map((p) => p.split(":\n")[0]),
		[1, 2].map((n) => `a learner with the code of reference/stage${n} does not get past stage ${n}, a test fails`),
	);
});

test("stages come from .stageN.test.ts names", () => {
	const tests = ["cart.test.ts", "cart.stage2.test.ts", "cart.stage3.test.ts"];
	assert.equal(stageOf("cart.test.ts"), 1);
	assert.equal(stageOf("cart.stage3.test.ts"), 3);
	assert.equal(stageCount(tests), 3);
	assert.equal(stageCount(["x.test.ts"]), 1);
	assert.deepEqual(testsUpTo(tests, 2), ["cart.test.ts", "cart.stage2.test.ts"]);
});

test("diff counts added and removed lines, ignoring comments and CRLF", () => {
	assert.deepEqual(diff("a\nb\nc\n", "a\nx\nc\n"), ["+ x", "- b"]);
	assert.equal(codeOnly("// c\n\nconst a = 1;\r\n"), "const a = 1;\n");
	const before = new Map([
		["a.ts", "const a = 1;\nconst b = 2;\n"],
		["b.ts", "same\n"],
	]);
	const after = new Map([
		["a.ts", "// note\r\nconst a = 1;\r\nconst b = 3;\r\nconst c = 4;\r\n"],
		["b.ts", "same\n"],
		["c.ts", "new\n"],
	]);
	assert.deepEqual(compareFiles(before, after), { added: 3, removed: 1, files: 2 });
});

test("the time limit is 60 s unless TYPESCRIPTLINGS_TIMEOUT holds a positive number of seconds", () => {
	assert.equal(testTimeout("5"), 5000);
	assert.equal(testTimeout("0.5"), 500);
	for (const bad of [undefined, "", "0", "-1", "5m"]) assert.equal(testTimeout(bad), 60_000, `for ${bad}`);
});

test("tests that never finish are stopped, and the output names the one that hung", async () => {
	const dir = await fixture("hang", {
		"wait.test.ts":
			'import { test } from "node:test";\ntest("waits for ever", async () => {\n\tsetInterval(() => {}, 1000);\n\tawait new Promise(() => {});\n});\n',
		"loop.test.ts": 'import { test } from "node:test";\ntest("loops for ever", () => {\n\tfor (;;);\n});\n',
		"spin.ts": "/** Adds. */\nexport function spin(n: number): void {\n\tfor (;;) {\n\t\tn = n === 1 ? 2 : 1;\n\t}\n}\n",
		"spin.test.ts": 'import { test } from "node:test";\nimport { spin } from "./spin.ts";\ntest("spins", () => spin(1));\n',
		"ok.test.ts": 'import { test } from "node:test";\ntest("is fine", () => {});\n',
	});
	const waited = await runTests(dir, ["wait.test.ts"], [], 1000);
	assert.match(waited ?? "", /did not finish within 1 s/);
	assert.match(waited ?? "", /waits for ever/);
	assert.match(waited ?? "", /This one was running: waits for ever\.\n.*\n.*for example to 300\.$/, "our words come last");
	assert.doesNotMatch(waited ?? "", /Interrupted|failing tests|resolution/);
	assert.match((await runTests(dir, ["loop.test.ts"], [], 1000)) ?? "", /did not finish within 1 s/);
	const spins = (await runTests(dir, ["spin.test.ts"], [], 1000)) ?? "";
	assert.match(spins, /stopped\.\nYour code was at spin\.ts:[34]\.\n/);
	assert.equal(await runTests(dir, ["ok.test.ts"]), undefined);

	const link = join(tmp, "link-to-hang");
	await symlink(dir, link, "junction");
	assert.match((await runTests(link, ["spin.test.ts"], [], 1000)) ?? "", /Your code was at spin\.ts:[34]\./, "a folder behind a link");
});

test("a wrong solution says what is wrong and what catches it", () => {
	assert.deepEqual(claimOf("// Wrong: joins with +: no separator.\r\n// Caught by: two keys never collide\r\nexport {};\r\n"), {
		wrong: "joins with +: no separator.",
		caught: "two keys never collide",
	});
	assert.equal(claimOf("// Wrong: no second line\nexport {};\n"), undefined);
	assert.equal(claimOf(""), undefined);
});

test("a wrong solution can say that one system does not show it", () => {
	const text = "// Wrong: a.\r\n// Caught by: b\r\n// Not on windows: no signal\r\nexport {};\r\n";
	assert.equal(notHere(text, "win32"), "no signal");
	assert.equal(notHere(text, "linux"), undefined);
	assert.equal(notHere("// Wrong: a.\n// Caught by: b\nexport {};\n// Not on windows: too late\n", "win32"), undefined);
});

test("a wrong solution must fail for the reason it names", () => {
	const failed = "✖ two keys never collide (1.5ms)\nℹ fail 1";
	assert.equal(wrongReason("two keys never collide", "tests", failed), undefined);
	assert.match(wrongReason("two keys", "tests", failed) ?? "", /should be caught by "two keys", but failed on "two keys never collide"/);
	assert.match(wrongReason("two keys never collide", "tests", "✖ a.test.ts (30ms)\nERR_MODULE_NOT_FOUND") ?? "", /ERR_MODULE_NOT_FOUND/);

	const unused = "\u001b[96mx/a.test.ts\u001b[0m:3:1 - error TS2578: Unused '@ts-expect-error' directive.";
	assert.equal(wrongReason("a.test.ts TS2578", "types", unused), undefined);
	assert.match(wrongReason("a.test.ts TS2578", "types", `${unused}\nx/a.ts:1:1 - error TS2307: Cannot find module`) ?? "", /a.ts TS2307/);
});

test("compilesWith type-checks a copy with one change, and refuses a change that does nothing", async () => {
	const dir = await fixture("compiles", { "port.ts": "export const port: number = 80;\n" });
	assert.equal(await compilesWith(dir, "port.ts", /80/, "81"), true);
	assert.equal(await compilesWith(dir, "port.ts", /80/, '"80"'), false);
	await assert.rejects(compilesWith(dir, "port.ts", /443/, "444"), /no longer contains/);
});

test("a part of a name is enough when only one exercise has it", () => {
	const names = ["03_loops/02_entries", "03_loops/02_entries_again", "05_arrays/07_triage_bakery_morning"];
	assert.equal(findName("bakery", names), names[2]);
	assert.equal(findName("exercises/05_arrays/07_triage_bakery_morning/", names), names[2]);
	assert.equal(findName("exercises\\05_arrays\\07_triage_bakery_morning", names), names[2]);
	assert.equal(findName("03_loops/02_entries", names), names[0], "a whole name wins");
	assert.throws(() => findName("03_loops", names), /"03_loops" fits 2 exercises, such as 03_loops\/02_entries and /);
	for (const none of ["cinema", "", "/"]) assert.throws(() => findName(none, names), /no exercise is called/);
});

test("the output of a failed test keeps the reason and drops node's own lines", async () => {
	const dir = await fixture("tidy", {
		"a.test.ts": [
			'import assert from "node:assert/strict";',
			'import { test } from "node:test";',
			'test("sum", () => assert.equal(3, 4, "2 + 2 is 4"));',
			'test("crash", () => { throw Object.assign(new Error("disk full"), { code: "ENOSPC" }); });',
			'test("log", () => { console.log("mine {"); });',
			'test("error as value", () => assert.equal(new Error("late"), 1));',
		].join("\n"),
	});
	const out = tidy((await runTests(dir, ["a.test.ts"])) ?? "");
	for (const kept of [
		"2 + 2 is 4",
		"3 !== 4",
		"disk full",
		"ENOSPC",
		"mine {",
		"a.test.ts:3",
		"✖ sum",
		"✔ log",
		"Error: late",
		"ℹ fail 3",
	]) {
		assert.ok(out.includes(kept), `${kept} is missing from:\n${out}`);
	}
	for (const dropped of ["generatedMessage", "node:internal", "duration_ms"])
		assert.ok(!out.includes(dropped), `${dropped} is still in:\n${out}`);
});

test("the output keeps what node says about a test that did not wait", async () => {
	const dir = await fixture("late", {
		"a.test.ts": [
			'import assert from "node:assert/strict";',
			'import { test } from "node:test";',
			'test("no await", () => { assert.rejects(Promise.reject(new Error("status 503")), TypeError); });',
			'test("note", (t) => t.diagnostic("seed 42"));',
			'test("later", { skip: true }, () => {});',
		].join("\n"),
	});
	const out = tidy((await runTests(dir, ["a.test.ts"])) ?? "");
	for (const kept of ['Error: Test "no await" at ', "asynchronous activity after the test ended", "status 503", "ℹ seed 42", "ℹ skipped 1"])
		assert.ok(out.includes(kept), `${kept} is missing from:\n${out}`);
	// The message has several lines, and only the first starts with ℹ.
	assert.match(out, /^ℹ Error: Test "no await".*\n\nError message:\n\nstatus 503" and would have caused the test to fail/m);
	for (const dropped of ["ℹ suites", "ℹ cancelled 0", "ℹ todo 0", "duration_ms"])
		assert.ok(!out.includes(dropped), `${dropped} is still in:\n${out}`);
});

test("the output names the error that throws or rejects got, once", async () => {
	const dir = await fixture("caught", {
		"a.test.ts": [
			'import assert from "node:assert/strict";',
			'import { test } from "node:test";',
			'const save = (): never => { throw new TypeError("no title"); };',
			'test("t", () => assert.throws(save, { name: "RangeError" }));',
			'test("r", async () => assert.rejects(async () => save(), RangeError, "want a RangeError"));',
			'test("told", () => assert.throws(save, RangeError));',
			'test("equal", () => assert.equal(3, 4));',
		].join("\n"),
	});
	const out = tidy((await runTests(dir, ["a.test.ts"])) ?? "");
	assert.equal(out.match(/The error it got: TypeError: no title\n +at .*a\.test\.ts:3:/g)?.length, 2, out);
	assert.equal(out.match(/The error it got/g)?.length, 2, out);
	assert.equal(out.match(/no title/g)?.length, 3, out);
	assert.ok(!out.includes("generatedMessage"), out);
});

test("only the first failures are shown in full, with the way to see the others", async () => {
	const failing = (n: number): string =>
		`import { test } from "node:test";\n${Array.from({ length: n }, (_, i) => `test("t${i + 1}", () => { throw new Error("reason ${i + 1}"); });`).join("\n")}`;
	const dir = await fixture("failures", { "two.test.ts": failing(2), "five.test.ts": failing(5) });
	const two = tidy((await runTests(dir, ["two.test.ts"])) ?? "");
	assert.equal(firstFailures(two, "run it"), two, "two failures are few enough to show");

	const out = firstFailures(tidy((await runTests(dir, ["five.test.ts"])) ?? ""), "run it");
	for (const kept of ["✖ t5", "reason 1", "reason 2", "five.test.ts:3", "ℹ fail 5", "3 more tests failed"])
		assert.ok(out.includes(kept), `${kept} is missing from:\n${out}`);
	assert.ok(!out.includes("reason 3"), `the third failure is still shown in full:\n${out}`);
	assert.ok(out.endsWith("\nrun it"));
	assert.equal(firstFailures("no list here", "run it"), "no list here");
});

/** Runs a copy of the runner on an exercise of its own, the way a learner does. */
async function learner(copy: string, files: Record<string, string>, input = ""): Promise<(...args: string[]) => string> {
	const root = join(tmp, copy);
	await cp(import.meta.dirname, join(root, "runner"), { recursive: true });
	for (const f of ["package.json", "tsconfig.json"]) await cp(join(ROOT, f), join(root, f));
	await mkdir(join(root, "node_modules"));
	for (const d of ["typescript", "@types"]) await symlink(join(ROOT, "node_modules", d), join(root, "node_modules", d), "junction");
	for (const [f, text] of Object.entries(files)) {
		await mkdir(join(root, f, ".."), { recursive: true });
		await writeFile(join(root, f), text);
	}
	const { NODE_TEST_CONTEXT: _, ...env } = process.env;
	return (...args) => spawnSync(process.execPath, ["runner/main.ts", ...args], { cwd: root, env, input, encoding: "utf8" }).stdout;
}

test("RECALL.md is shown when an exercise passes, and not before", async () => {
	const failing = [1, 2, 3].map((i) => `test("t${i}", () => assert.equal(answer, 42, "reason ${i}"));`);
	const source = "export const answer: number = 41;\n";
	const run = await learner("copy", {
		"exercises/01_x/01_y/a.ts": source,
		"exercises/01_x/01_y/a.test.ts": `import assert from "node:assert/strict";\nimport { test } from "node:test";\nimport { answer } from "./a.ts";\n${failing.join("\n")}\n`,
		"solutions/01_x/01_y/RECALL.md": "An old idea.\n",
	});
	const before = run("run", "01_y");
	assert.match(before, /a test failed/);
	assert.doesNotMatch(before, /An old idea|reason 3/);
	assert.match(before, /npm run run -- 01_x\/01_y --all/);
	assert.match(run("run", "01_y", "--all"), /reason 3/);

	await writeFile(join(tmp, "copy", "exercises/01_x/01_y/a.ts"), source.replace("41", "42"));
	assert.match(run("run", "01_y"), /✓ 01_x\/01_y[\s\S]*An old idea\./);
});

test("a sound design says how it differs, and how far it goes", () => {
	assert.deepEqual(designOf("// Sound: plain ifs: no table.\r\nexport {};\r\n"), { differs: "plain ifs: no table." });
	assert.deepEqual(designOf("// Sound up to stage 2: a list\n"), { differs: "a list", upTo: 2 });
	for (const no of ["// Sound\n", "// Sound:\n", "// Unsound: x\n", "\n// Sound: late\n", ""]) assert.equal(designOf(no), undefined, no);
});

test("verify sound runs all stages on every stored design", async () => {
	const at = "solutions/01_x/01_y/testdata/sound";
	const code = "export const double = (n: number): number => n + n;\n";
	const triple = "export const triple = (n: number): number => n + n + n;\n";
	const head = 'import assert from "node:assert/strict";\nimport { test } from "node:test";\n';
	const stage1 = `${head}import { double } from "./a.ts";\ntest("double", () => assert.equal(double(2), 4));\n`;
	const stage2 = `${head}import { triple } from "./a.ts";\n// Stage 2.\ntest("triple", () => assert.equal(triple(2), 6));\n`;
	const files: Record<string, string> = { "exercises/01_x/02_z/a.test.ts": "" };
	for (const tree of ["exercises", "solutions"]) {
		files[`${tree}/01_x/01_y/a.ts`] = code + triple;
		files[`${tree}/01_x/01_y/a.test.ts`] = stage1;
		files[`${tree}/01_x/01_y/a.stage2.test.ts`] = stage2;
	}
	const run = await learner("sound", {
		...files,
		[`${at}/good/a.ts`]: `// Sound: adds.\n${code}${triple}`,
		[`${at}/new_file/a.ts`]: `${code}export { triple } from "./b.ts";\n`,
		[`${at}/new_file/b.ts`]: `// Sound: two files.\n${triple}`,
		[`${at}/part/a.ts`]: `// Sound up to stage 1: adds.\n${code}`,
	});
	assert.match(run("verify", "sound"), /good is accepted[\s\S]*new_file is accepted[\s\S]*part is accepted[\s\S]*all 3 sound designs/);
	assert.match(run("verify", "sound", "01_x/02_z"), /all 0 sound designs/);
	assert.equal(run("verify", "sound", "02"), "");

	const put = async (path: string, text: string): Promise<void> => {
		await mkdir(join(tmp, "sound", path, ".."), { recursive: true });
		await writeFile(join(tmp, "sound", path), text);
	};
	await put(`${at}/late/a.ts`, `// Sound: adds.\n${code}export const triple = (n: number): number => n;\n`);
	await put(`${at}/types/a.ts`, `// Sound: adds.\n${code}`);
	await put(`${at}/silent/a.ts`, code + triple);
	await put(`${at}/far/a.ts`, `// Sound up to stage 2: adds.\n${code}${triple}`);
	await put(`${at}/own_test/a.test.ts`, "// Sound: no test.\n");
	await put(`${at}/loose.ts`, "// Sound: loose.\n");
	await put("exercises/01_x/01_y/testdata/sound/seen/a.ts", "// Sound: seen.\n");
	const out = run("verify", "sound", "01_x/01_y");
	for (const want of [
		/late: is refused by the tests:[\s\S]*triple/,
		/types: does not type-check/,
		/silent: no file starts with a comment/,
		/far: it goes up to stage 2, and the exercise has 2/,
		/own_test: a\.test\.ts is a test the learner does not write/,
		/loose\.ts: a design is a directory/,
		/01_y: testdata\/sound belongs in solutions/,
		/7 problems with 9 sound designs/,
	]) {
		assert.match(out, want);
	}
});

test("verify paths finds names of exercises that do not exist, and nothing else", async () => {
	const root = join(tmp, "paths");
	for (const [f, text] of Object.entries({
		"exercises/03_loops/01_for_of/a.ts": "",
		"exercises/03_loops/03_entries/a.ts": "",
		"exercises/08_json/02_dates/a.ts": "",
		"exercises/08_json/README.md": "",
	})) {
		await mkdir(join(root, f, ".."), { recursive: true });
		await writeFile(join(root, f), text);
	}
	const chapters = await chaptersIn(root);
	const dead = (file: string, text: string) => deadPaths(root, file, text, chapters);
	const hints = "solutions/08_json/02_dates/HINTS.md";
	for (const fine of [
		"As in 03_loops/03_entries.",
		"See 03_loops/03, 03_loops and `02_dates`.",
		"../../exercises/08_json/README.md and exercises/03_loops/01_for_of/a.ts",
		"10_000 rows, 01_create.sql, 2026/03_old, 03/04 and NN_chapter/NN_idea",
		"| 03_loops | 03_entries |",
	]) {
		assert.deepEqual(dead(hints, fine), [], fine);
	}
	for (const [text, name] of [
		["As in 03_loops/02_entries.", "03_loops/02_entries does not exist (there is 03_loops/03_entries)"],
		["ok\nthe loop of 03_loops/02", "03_loops/02 does not exist"],
		["See 04_loops.", "04_loops does not exist"],
		["See 01_for_of.", "01_for_of does not exist (there is 03_loops/01_for_of)"],
		["exercises/08_json/NOTES.md", "exercises/08_json/NOTES.md does not exist"],
		["| 03_loops | 02_dates |", undefined],
	] as const) {
		const want = name === undefined ? [] : [`${hints}:${text.split("\n").length}: ${name}`];
		assert.deepEqual(dead(hints, text), want, text);
	}
	assert.equal(dead("guides/recall.md", "| 03_loops | 02_dates |").length, 1, "a row of a guide names its chapter");
	assert.deepEqual(dead("guides/recall.md", "| 02_dates |"), []);
	const code = "exercises/03_loops/01_for_of/a.ts";
	assert.deepEqual(dead(code, 'const file = "09_gone/01_old";'), [], "a text in code is data");
	assert.equal(dead(code, "f(); // as in 09_gone/01_old").length, 1);
	assert.equal(dead(code, " * as in 09_gone/01_old").length, 1);
});

test("verify paths reads all trees, the guides and the README", async () => {
	const run = await learner("dead_paths", {
		"exercises/01_x/01_y/a.ts": "// 02_a/01\n",
		"solutions/01_x/01_y/HINTS.md": "02_b/01\n",
		"drills/01_x/KEY.md": "02_c/01\n",
		"guides/recall.md": "02_d/01\n",
		"README.md": "02_e/01\n",
	});
	const out = run("verify", "paths");
	for (const want of ["a.ts:1: 02_a", "HINTS.md:1: 02_b", "KEY.md:1: 02_c", "recall.md:1: 02_d", "README.md:1: 02_e", "5 names"]) {
		assert.ok(out.includes(want), `${want} in ${out}`);
	}
	assert.match(run("verify", "paths", "01_x/01_y"), /2 names/);
});

test("copies of the repo that share node_modules, and runs in one copy, do not share files", async () => {
	const names = ["shared_a", "shared_b"];
	for (const name of names)
		await learner(name, { "exercises/01_x/01_y/a.ts": `export const n: number = ${name === "shared_a" ? "1" : '"one"'};\n` });
	const [a, b] = names.map((n) => join(tmp, n)) as [string, string];
	await rm(join(b, "node_modules"), { recursive: true });
	await symlink(join(a, "node_modules"), join(b, "node_modules"), "junction");
	const old = join(a, ".typescriptlings", "tmp", "wrong-aB3xY9");
	const other = join(a, ".typescriptlings", "tmp", "types-other");
	for (const d of [old, other]) await mkdir(d, { recursive: true });
	await utimes(old, 0, 0);
	const [inA, inB] = (await Promise.all([a, b].map((root) => import(pathToFileURL(join(root, "runner", "check.ts")).href)))) as [
		typeof import("./check.ts"),
		typeof import("./check.ts"),
	];
	const dir = (root: string): string => join(root, "exercises", "01_x", "01_y");
	const [good, bad, leftOut] = await Promise.all([inA.typecheck(dir(a)), inB.typecheck(dir(b)), inB.typecheck(dir(b), ["a.ts"])]);
	assert.equal(good, undefined);
	assert.match(bad ?? "", /TS2322/);
	assert.match(leftOut ?? "", /TS18003/, "a run that leaves a file out has a config of its own");
	assert.deepEqual(await readdir(join(a, "node_modules")), ["@types", "typescript"], "nothing is written to node_modules");
	assert.deepEqual(await readdir(join(a, ".typescriptlings", "tmp")), ["types-other"], "only what a killed run left long ago goes");
});

test("the clean-up leaves what is not ours", async () => {
	const old = async (path: string): Promise<void> => {
		await mkdir(path, { recursive: true });
		await writeFile(join(path, "letter.txt"), "keep me");
		await utimes(path, 0, 0);
	};
	for (const [name, linked] of [
		["clean_plain", undefined],
		["clean_tmp_link", [".typescriptlings", "tmp"]],
		["clean_state_link", [".typescriptlings"]],
	] as const) {
		await learner(name, {});
		const root = join(tmp, name);
		const theirs = join(tmp, `${name}_theirs`);
		const folder = join(root, ".typescriptlings", "tmp");
		if (linked === undefined) await mkdir(folder, { recursive: true });
		else {
			await mkdir(linked.length === 1 ? join(theirs, "tmp") : theirs, { recursive: true });
			await rm(join(root, ...linked), { recursive: true, force: true });
			await mkdir(join(root, ...linked, ".."), { recursive: true });
			await symlink(theirs, join(root, ...linked), "junction");
		}
		await old(join(folder, "photos"));
		await old(join(folder, "wrong-aB3xY9"));
		const { scratch } = (await import(pathToFileURL(join(root, "runner", "state.ts")).href)) as typeof import("./state.ts");
		const own = await scratch("types");
		await rm(own, { recursive: true });
		const left = linked === undefined ? ["photos"] : ["photos", "wrong-aB3xY9"];
		assert.deepEqual((await readdir(folder)).sort(), left, name);
		assert.equal(await readFile(join(folder, "photos", "letter.txt"), "utf8"), "keep me");
	}
});

test("saved progress is replaced in one step", async () => {
	await learner("one_step", {});
	const root = join(tmp, "one_step");
	const { writeState } = (await import(pathToFileURL(join(root, "runner", "state.ts")).href)) as typeof import("./state.ts");
	await writeState("old", "cues.json");
	const file = join(root, ".typescriptlings", "cues.json");
	// A second name of the old file still shows its text, unless it was written over.
	await link(file, join(root, "reader"));
	await writeState("new", "cues.json");
	assert.equal(await readFile(join(root, "reader"), "utf8"), "old");
	assert.equal(await readFile(file, "utf8"), "new");
	assert.deepEqual(await readdir(join(root, ".typescriptlings")), ["cues.json"]);
});

test("a stage has no cost line when the work is in a bundle", async () => {
	const passes = 'import { test } from "node:test";\n\n// Stage 2: merge.\ntest("t", () => {});\n';
	const run = await learner("bundled", {
		"exercises/01_x/01_y/doc.ts": "export {};\n",
		"exercises/01_x/01_y/a.test.ts": passes,
		"exercises/01_x/01_y/a.stage2.test.ts": passes,
	});
	assert.match(run("run", "01_y"), /stage 2: your code passed it without a change/);
	await writeFile(join(tmp, "bundled", "exercises/01_x/01_y/result.bundle"), "commits");
	const out = run("run", "01_y");
	assert.match(out, /01_x\/01_y/);
	assert.doesNotMatch(out, /stage \d/);
});

test("a chapter without exercises breaks no command", async () => {
	const run = await learner("empty", {
		"exercises/01_x/01_y/a.test.ts": 'import { test } from "node:test";\ntest("t", () => {});\n',
		"exercises/02_empty/README.md": "# Nothing here yet\n",
		"solutions/02_empty/README.md": "# Nothing here yet\n",
	});
	assert.match(run("list"), /1\/1 done/);
	assert.match(run("watch"), /All 1 exercises done/);
	for (const mode of ["shipped", "solutions", "done", "headers", "hints", "compare", "wrong", "sound"]) {
		assert.match(run("verify", mode, "02_empty"), /\b[Aa]ll 0 /, mode);
	}
	assert.equal(run("verify", "solutions", "02_emty"), "");
});

/**
 * An exercise that is done when the file at target says "right". Each run of its test writes
 * started-N next to it, with what it read, and the first two runs wait for the file go-N.
 */
const slowTest = (target: string): string => `import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { setTimeout as pause } from "node:timers/promises";
const turns = join(import.meta.dirname, "../../../turns");
test("t", async () => {
	const text = readFileSync(${target}, "utf8");
	const n = readdirSync(turns).filter((f) => f.startsWith("started-")).length + 1;
	writeFileSync(join(turns, "started-" + n), text);
	while (n < 3 && !existsSync(join(turns, "go-" + n))) await pause(10);
	assert.match(text, /right/);
});
`;

/** Starts watch in root. The runs of slowTest are steered with started and go. */
async function watching(
	root: string,
	stdin: "ignore" | "pipe" = "ignore",
): Promise<{
	child: ChildProcess;
	/** Waits until the output has this after what the last call has found. */
	says(text: string): Promise<string>;
	started(n: number): Promise<void>;
	go(n: number): Promise<void>;
	rests(times?: number): Promise<void>;
	ends(): Promise<string>;
}> {
	await mkdir(join(root, "turns"));
	const { NODE_TEST_CONTEXT: _, ...env } = process.env;
	const child = spawn(process.execPath, ["runner/main.ts", "watch"], { cwd: root, env, stdio: [stdin, "pipe", "pipe"] });
	after(() => child.kill("SIGKILL"));
	let out = "";
	let read = 0;
	child.stdout?.setEncoding("utf8").on("data", (part: string) => (out += part));
	child.stderr?.setEncoding("utf8").on("data", (part: string) => (out += part));
	const wait = async (what: string, ready: () => boolean): Promise<void> => {
		const end = Date.now() + 30_000;
		while (!ready()) {
			if (Date.now() > end) assert.fail(`${what} did not happen, watch printed:\n${out}`);
			await pause(20);
		}
	};
	return {
		child,
		async says(text) {
			await wait(`"${text}"`, () => out.includes(text, read));
			const from = read;
			read = out.indexOf(text, read) + text.length;
			return out.slice(from, read);
		},
		started: (n) => wait(`check ${n}`, () => existsSync(join(root, "turns", `started-${n}`))),
		go: (n) => writeFile(join(root, "turns", `go-${n}`), ""),
		rests: (times = 1) => wait(`the end of check ${times}`, () => out.split("Watching for changes").length > times),
		async ends() {
			await wait("the end of watch", () => child.exitCode !== null);
			return out;
		},
	};
}

test("a save while watch checks for the first time leads to another check", async () => {
	await learner("watch-save", {
		"exercises/01_x/01_y/a.ts": "export {}; // wrong\n",
		"exercises/01_x/01_y/a.test.ts": slowTest('join(import.meta.dirname, "a.ts")'),
	});
	const root = join(tmp, "watch-save");
	const w = await watching(root);
	await w.started(1);
	await writeFile(join(root, "exercises/01_x/01_y/a.ts"), "export {}; // right\n");
	await pause(300); // longer than watch waits for more saves
	await w.go(1);
	await w.go(2);
	assert.match(await w.ends(), /All 1 exercises done/);
});

/** An exercise with a brief, done when main.js in the learner's own folder says "right". WHERE names no folder yet. */
async function withOwnFolder(copy: string): Promise<{ own: string; root: string; where: string }> {
	const root = join(tmp, copy);
	const own = join(tmp, `${copy}-program`);
	await mkdir(own);
	await writeFile(join(own, "main.js"), "// wrong\n");
	await learner(copy, {
		"exercises/01_x/01_y/BRIEF.md": "Done when: it works.\n",
		"exercises/01_x/01_y/WHERE": "// nowhere yet\n",
		"exercises/01_x/01_y/a.test.ts": slowTest('join(import.meta.dirname, "WHERE")')
			.replace("const n =", 'const own = text.startsWith("//") ? text : readFileSync(join(text.trim(), "main.js"), "utf8");\n\tconst n =')
			.replace("assert.match(text", "assert.match(own"),
	});
	return { own, root, where: join(root, "exercises/01_x/01_y/WHERE") };
}

test("a save in the learner's own folder during the first check after WHERE names it leads to another check", async () => {
	const { own, root, where } = await withOwnFolder("watch-own");
	await writeFile(join(own, "package.json"), "{}\n");
	const w = await watching(root);
	await w.started(1);
	await w.go(1);
	await w.rests();
	await writeFile(where, `${own}\n`);
	await w.started(2);
	await writeFile(join(own, "main.js"), "// right\n");
	await pause(300);
	await w.go(2);
	assert.match(await w.ends(), /All 1 exercises done/);
});

test("npm init in the folder that WHERE names leads to another check, and from then on every save does", async () => {
	const { own, root, where } = await withOwnFolder("watch-init");
	const w = await watching(root);
	await w.started(1);
	await w.go(1);
	await w.rests();
	await w.go(2);
	await writeFile(where, `${own}\n`);
	await w.rests(2);
	await writeFile(join(own, "package.json"), "{}\n");
	await w.rests(3);
	await writeFile(join(own, "main.js"), "// right\n");
	assert.match(await w.ends(), /All 1 exercises done/);
});

test("the answers to PREDICT.md appear next to the learner's, once the exercise passes", async () => {
	const doc = (answer: string): string => `# T\n\n## How many?\n\n${answer}\n\n## ${SUBMIT}\n\nyes\n`;
	const run = await learner("predicted", {
		"exercises/01_x/01_y/a.ts": "export const answer: number = 41;\n",
		"exercises/01_x/01_y/a.test.ts": `import assert from "node:assert/strict";\nimport { test } from "node:test";\nimport { answer } from "./a.ts";\ntest("t", () => assert.equal(answer, 42));\n`,
		"exercises/01_x/01_y/PREDICT.md": doc("Two, I guess."),
		"solutions/01_x/01_y/PREDICT.md": doc("Three, because."),
	});
	const before = run("run", "01_y");
	assert.match(before, /Two, I guess/);
	assert.doesNotMatch(before, /Three, because/);
	await writeFile(join(tmp, "predicted", "exercises/01_x/01_y/a.ts"), "export const answer: number = 42;\n");
	assert.match(run("run", "01_y"), /How many\?[\s\S]*Two, I guess[\s\S]*Three, because/);
});

const NEXT = "Press Enter for the next exercise, or Ctrl+C to quit.";

/** Two exercises that the test calls right when answer is 42. The first has a prediction, and the second cannot be solved. */
async function predictions(copy: string): Promise<{ root: string; save: (answer: number, marker?: boolean) => Promise<void> }> {
	const doc = (answer: string): string => `# T\n\n## How many?\n\n${answer}\n\n## ${SUBMIT}\n\nyes\n`;
	const code = (answer: number, marker: boolean): string => `${marker ? `${MARKER}\n` : ""}export const answer: number = ${answer};\n`;
	const right = `import assert from "node:assert/strict";\nimport { test } from "node:test";\nimport { answer } from "./a.ts";\ntest("t", () => assert.equal(answer, 42));\n`;
	await learner(copy, {
		"exercises/01_x/01_y/a.ts": code(41, true),
		"exercises/01_x/01_y/a.test.ts": right,
		"exercises/01_x/01_y/PREDICT.md": doc("Two, I guess."),
		"solutions/01_x/01_y/PREDICT.md": doc("Three, because."),
		"exercises/01_x/02_z/a.ts": code(0, true),
		"exercises/01_x/02_z/a.test.ts": right,
	});
	const root = join(tmp, copy);
	return { root, save: (answer, marker = false) => writeFile(join(root, "exercises/01_x/01_y/a.ts"), code(answer, marker)) };
}

test("watch shows our answers and waits, when the repair and the marker come in one save", async () => {
	const { root, save } = await predictions("one-save");
	const w = await watching(root, "pipe");
	w.child.stdin?.write("\n"); // nobody has asked for this one
	await w.says("Watching for changes");
	w.child.stdin?.write("\n\n");
	await save(42);
	assert.match(await w.says(NEXT), /✓ 01_x\/01_y\n[\s\S]*Two, I guess[\s\S]*Three, because/);
	await pause(500);
	assert.equal(w.child.exitCode, null);
	w.child.stdin?.write("\n");
	assert.match(await w.says("Watching for changes"), /^\nExercise 2 of 2\. Edit exercises\/01_x\/02_z\//);
});

test("watch does not wait when our answers were on the screen before, or when the exercise was done before", async () => {
	const { root, save } = await predictions("two-saves");
	const w = await watching(root, "pipe");
	await w.says("Watching for changes");
	await save(42, true);
	assert.match(await w.says("Watching for changes"), /Delete the[\s\S]*Three, because/);
	await save(42);
	assert.doesNotMatch(await w.says("Watching for changes"), /Press Enter/);
	w.child.kill("SIGKILL");
	await rm(join(root, "turns"), { recursive: true });
	const again = await watching(root, "pipe");
	assert.match(await again.says("Watching for changes"), /^Exercise 2 of 2\./);
});

test("a repair while watch was stopped is shown at the next start, and only once", async () => {
	const { root, save } = await predictions("while-stopped");
	const again = async () => {
		await rm(join(root, "turns"), { recursive: true, force: true });
		return watching(root, "pipe");
	};
	const first = await again();
	await first.says("Watching for changes");
	first.child.kill("SIGKILL");
	await save(42);
	const second = await again();
	assert.match(await second.says(NEXT), /Three, because/);
	second.child.stdin?.write("\n");
	await second.says("Watching for changes");
	second.child.kill("SIGKILL");
	assert.match(await (await again()).says("Watching for changes"), /^Exercise 2 of 2\./);
});

test("what run has shown is not shown again by watch", async () => {
	const { root, save } = await predictions("seen-in-run");
	const w = await watching(root, "pipe");
	await w.says("Watching for changes");
	w.child.kill("SIGKILL");
	await save(42);
	const { NODE_TEST_CONTEXT: _, ...env } = process.env;
	assert.match(
		spawnSync(process.execPath, ["runner/main.ts", "run", "01_y"], { cwd: root, env, encoding: "utf8" }).stdout,
		/Three, because/,
	);
	await rm(join(root, "turns"), { recursive: true });
	assert.match(await (await watching(root, "pipe")).says("Watching for changes"), /^Exercise 2 of 2\./);
});

test("nobody is asked about what was done before the runner kept notes, also not after run", async () => {
	const { root, save } = await predictions("far-along");
	await save(42);
	const { NODE_TEST_CONTEXT: _, ...env } = process.env;
	spawnSync(process.execPath, ["runner/main.ts", "run", "01_y"], { cwd: root, env });
	assert.equal(existsSync(join(root, ".typescriptlings/shown")), false, "only watch begins with the notes");
	const w = await watching(root, "pipe");
	assert.match(await w.says("Watching for changes"), /^Exercise 2 of 2\./);
	assert.ok(existsSync(join(root, ".typescriptlings/shown/01_x/01_y")));
});

test("Ctrl+C ends watch while it waits for Enter", async () => {
	const { root, save } = await predictions("stop-at-enter");
	const w = await watching(root, "pipe");
	await w.says("Watching for changes");
	await save(42);
	await w.says(NEXT);
	const ended = once(w.child, "exit");
	w.child.kill("SIGINT");
	assert.deepEqual(await ended, [null, "SIGINT"]);
});

test("a whole drill, from the first question to the closing line", async () => {
	const kase = (n: number): string => `## ${n}. Case\n\nSome code ${n}.\n\nVerdict:\nWhy:\nSure:\n`;
	const key = (n: number): string => `## ${n}\nverdict: depends\ncue: some-cue\nBecause ${n}.\n`;
	const run = await learner(
		"drill",
		{
			"exercises/01_x/01_y/a.test.ts": "",
			"drills/01_x/TRIAGE.md": `# T\n\n${kase(1)}\n${kase(2)}`,
			"drills/01_x/KEY.md": `${key(1)}\n${key(2)}`,
			".typescriptlings/cues.json": "{",
		},
		"x\nd\n\nthe caller\n40\n80%\nf\nlooks fine\n60\n",
	);
	const out = run("drill");
	const order = [
		"fine, broken or depends? x",
		"one of the three words",
		"which one fact decides it? \n",
		"A few words are enough",
		"which one fact decides it? the caller",
		"how sure, 50 to 100? 40",
		"from 50",
		"    you said: the caller\n\n    Because",
		"why? looks fine",
		"    you said: looks fine\n\n    Because",
		"  some-cue: You have not written a note for this cue yet. guides/instincts.md has its row.",
		"Score: 1 of 2.",
	];
	let at = 0;
	for (const want of order) {
		const found = out.indexOf(want, at);
		assert.notEqual(found, -1, `no "${want}" after character ${at} of:\n${out}`);
		at = found + want.length;
	}
	const state = join(tmp, "drill", ".typescriptlings");
	assert.equal(await readFile(join(state, "cues.json.damaged"), "utf8"), "{", "damaged progress is set aside and stops nothing");
	assert.match(await readFile(join(state, "cues.json"), "utf8"), /"seen": 2,\s+"caught": 1/);
});

test("a drill with nothing left for today says so", async () => {
	const run = await learner("drilled", {
		"exercises/01_x/01_y/a.test.ts": "",
		"drills/01_x/TRIAGE.md": "# T\n\n## 1. Case\n\nSome code.\n",
		"drills/01_x/KEY.md": "## 1\nverdict: fine\ncue: some-cue\nBecause.\n",
		".typescriptlings/drill.json": JSON.stringify({ "drills/01_x#1": Temporal.Now.plainDateISO().toString() }),
	});
	assert.match(run("drill"), /^You have answered every case you can get today\. Come back tomorrow/);
});

test("an exercise without code has its marker in WHERE and its Done when in BRIEF.md", async () => {
	const ex = join(tmp, "brief-ex");
	const sol = join(tmp, "brief-sol");
	for (const dir of [ex, sol]) {
		await mkdir(dir);
		await writeFile(join(dir, "x.test.ts"), "");
		await writeFile(join(dir, "BRIEF.md"), "Build it.\n\nDone when: it runs.\n");
	}
	await writeFile(join(ex, "WHERE"), `${MARKER}\n// Replace these lines.\n`);
	await writeFile(join(sol, "WHERE"), "testdata/program\n");
	assert.equal(await hasMarker(ex), true);
	assert.equal(await hasMarker(sol), false);
	assert.deepEqual(await doneProblems(ex), []);
	assert.deepEqual(await headerProblems(ex, sol), []);

	await writeFile(join(sol, "BRIEF.md"), "Build it.\n");
	assert.deepEqual(await doneProblems(sol), ['BRIEF.md has no "Done when:" line']);
	assert.deepEqual(await headerProblems(ex, sol), ["BRIEF.md: the solution's brief differs from the exercise's"]);
});

test("programDir follows WHERE only to a folder with a package.json", async () => {
	const dir = join(tmp, "where");
	await mkdir(join(dir, "mine"), { recursive: true });
	assert.equal(await programDir(dir), undefined);
	await writeFile(join(dir, "WHERE"), `${MARKER}\n// Replace these lines.\n`);
	assert.equal(await programDir(dir), undefined);
	await writeFile(join(dir, "WHERE"), "// my program\r\n  mine \r\n");
	assert.equal(await programDir(dir), undefined);
	await writeFile(join(dir, "mine", "package.json"), "{}");
	const mine = await realpath(join(dir, "mine"));
	assert.equal(await programDir(dir), mine);
	await writeFile(join(dir, "WHERE"), join(dir, "mine"));
	assert.equal(await programDir(dir), mine);
});

test("a folder inside an exercise is no exercise of its own", () => {
	const dirs = ["a", "a-b", join("a", "x"), join("a", "x", "y"), "b", join("b", "z")];
	assert.deepEqual(dropNested(dirs), ["a", "a-b", "b"]);
});

test("a skipped stage is named with its reason, only on that system", async () => {
	const dir = join(tmp, "skipped");
	await mkdir(dir);
	const title = "it ends";
	await writeFile(join(dir, "x.test.ts"), 'test("it runs", () => {});\n');
	await writeFile(
		join(dir, "x.stage2.test.ts"),
		`// Stage 2 of 2. It ends.\n//\n// Skipped on windows: no signal\n// is sent there.\n//\n// More.\ntest(${JSON.stringify(title)}, () => {});\n`,
	);
	const tests = ["x.stage2.test.ts", "x.test.ts"];
	assert.deepEqual(await skippedStages(dir, tests, "win32"), ["Stage 2 was skipped, so nothing has tested it. no signal\nis sent there."]);
	assert.deepEqual(await skippedStages(dir, tests, "linux"), []);
	assert.equal(await onlySkipped(dir, title, "win32"), true);
	assert.equal(await onlySkipped(dir, "it runs", "win32"), false);
	assert.equal(await onlySkipped(dir, title, "linux"), false);
});
