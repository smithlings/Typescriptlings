// Unit tests for the runner's parsing and counting. Run with:
//   node --test runner/
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { parseRecord, pick, ready, relabel, status } from "./choose.ts";
import { codeOnly, compareFiles, diff } from "./diff.ts";
import { doneProblems, doneWhen, header, headerProblems, importedNames, mentions } from "./done.ts";
import { hintProblems } from "./hints.ts";
import { stageCount, stageOf, testsUpTo } from "./stages.ts";
import { lines, SUBMIT, sections, unanswered } from "./text.ts";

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

test("sections splits on ## and trims answers", () => {
	assert.deepEqual(sections("intro\n## Q1\n\n  one  \n## Q2\r\n"), [
		{ question: "Q1", answer: "one" },
		{ question: "Q2", answer: "" },
	]);
});

test("PREDICT.md is open until every question is answered and the last says yes", () => {
	assert.deepEqual(unanswered(predict("", "")), ["What does it print?", SUBMIT]);
	assert.deepEqual(unanswered(predict("42", "")), [SUBMIT]);
	assert.deepEqual(unanswered(predict("42", "not yet")), [SUBMIT]);
	assert.deepEqual(unanswered(predict("42", "Yes.")), []);
	assert.deepEqual(unanswered(predict("42", "yes").replaceAll("\n", "\r\n")), []);
	assert.deepEqual(unanswered("no sections"), [SUBMIT]);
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
