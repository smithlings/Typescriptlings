// Unit tests for the judgement gates (triage, review, first move) and the
// drill. Nothing here reads or writes the learner's state.
import assert from "node:assert/strict";
import { test } from "node:test";
import { applyOutcome, type Cue, type Cues, orderCues, parseCues, parseLesson } from "./cues.ts";
import { renderChange } from "./diff.ts";
import type { Docs, Gate } from "./documents.ts";
import { type DrillCase, drillSummary, runDrill, selectCases } from "./drill.ts";
import { first, parseFirst } from "./first.ts";
import {
	appearsIn,
	coverageProblems,
	firstAnswer,
	mixProblems,
	orderProblems,
	parseInstincts,
	referenceProblems,
	sizeProblems,
	withoutAnswers,
} from "./judgement.ts";
import type { DocumentFile } from "./paths.ts";
import {
	changedFiles,
	clashes,
	covers,
	match,
	misplaced,
	parseComment,
	readComments,
	review,
	parseKey as reviewKey,
	sharedNote,
} from "./review.ts";
import { unreadableDoc, unreadableKey } from "./strict.ts";
import { fields, parts, SUBMIT } from "./text.ts";
import { answerProblems, calibration, parseCases, parseKey, sureProblem, triage, type Verdict } from "./triage.ts";

const crlf = (s: string): string => s.replaceAll("\n", "\r\n");

/** One save of the document: what is kept afterwards, and what the learner reads. */
function save<P extends { lessons: Map<string, string> }>(gate: Gate<P>, docs: Docs, saved = "") {
	const before = gate.parse(saved);
	const after = gate.advance(docs, before);
	return { ...gate.judge(docs, before, after), state: gate.format(after), outcomes: gate.outcomes(docs, before, after) };
}

test("parts and fields treat a fence as code", () => {
	const { parts: all } = parts("# T\n\n## 1. A\n```text\n## no\nWhy: no\n```\nWhy: one\n  two\nSure:\n");
	assert.deepEqual(
		all.map((p) => p.heading),
		["1. A"],
	);
	const { before, values } = fields(all[0]!.body, ["Why", "Sure"]);
	assert.equal(before.length, 4);
	assert.deepEqual(
		[...values],
		[
			["Why", "one two"],
			["Sure", ""],
		],
	);
});

const answer = (verdict = "", why = "", sure = ""): string => `Verdict: ${verdict}\nWhy: ${why}\nSure: ${sure}\n`;
const triageDoc = (answers: string[], next = ""): string =>
	`# T\n\n${answers.map((a, i) => `## ${i + 1}. Case\nFor the list.\n\`\`\`ts\nf();\n\`\`\`\n${a}\n`).join("")}## Next time\n${next}`;
const triageDocs = (answers: string[], next?: string): Docs => ({
	doc: triageDoc(answers, next),
	key: "## 1\nverdict: broken\ncue: zero\nExplanation: first reason.\n\n## 2\nverdict: fine\ncue: edge\nExplanation: second reason.\n",
	change: "",
});

test("a triage case locks on a full answer with a percent sign", () => {
	const open = (a: string): number => answerProblems(parseCases(triageDoc([a]))[0]!).length;
	assert.equal(open(answer("Broken", "zero", "90%")), 0);
	assert.equal(open(crlf(answer("depends", "zero", "50%"))), 0);
	assert.equal(open(answer("Broken.", "zero", "80 %")), 0);
	assert.equal(open(answer("broken", "zero", "100 %")), 0);
	assert.equal(open(answer("b", "zero", "90%")), 1, "a first letter is for the drill");
	assert.equal(open(answer("broken", "zero", "90")), 1);
	assert.equal(open(answer("maybe", "zero", "90%")), 1);
	assert.equal(open(answer("broken", "", "90%")), 1);
	assert.equal(open(answer()), 3);
	for (const bad of ["40%", "101%", "9", "very", "90 percent"]) assert.notEqual(sureProblem(bad, false), undefined, bad);
	assert.equal(sureProblem("90", false), undefined);
	assert.match(sureProblem("30%", true) ?? "", /starts at 50%, a coin toss.*another verdict/);
	assert.match(sureProblem("9", true) ?? "", /without a percent sign/, "it may become 90%");
});

test("the first triage answer wins over later edits", () => {
	const one = save(triage, triageDocs([answer("fine", "ok", "90%"), answer()]));
	assert.equal(one.done, false);
	assert.match(one.report, /Wrong, the answer is broken\.\n {4}first reason\./);
	assert.deepEqual(one.outcomes, [{ cue: "zero", caught: false }]);

	const edited = save(triage, triageDocs([answer("broken", "ok", "90%"), answer()]), one.state);
	assert.equal(edited.state, one.state);
	assert.deepEqual(edited.outcomes, []);
	assert.match(edited.report, /your first answer, fine 90%, counts/);
});

test("triage explains every case locked by one save, then waits for the Next time lines", () => {
	const answers = [answer("fine", "a", "60%"), answer("fine", "b", "95%")];
	const all = save(triage, { ...triageDocs(answers), doc: crlf(triageDoc(answers)) });
	assert.match(all.report, /first reason/);
	assert.match(all.report, /second reason/);
	assert.match(all.report, /Score: 1 of 2\.\nBy cue:\n {2}zero: 0 of 1\nWhen/, "only the missed cue is listed");
	assert.equal(all.done, false);
	assert.deepEqual(all.missed, ["zero"]);

	const done = save(triage, triageDocs(answers, "zero: Next time I see ||, I check 0.\n"), all.state);
	assert.equal(done.done, true);
	const rerun = save(triage, triageDocs(answers), done.state);
	assert.match(rerun.report, /first reason/, "a finished set still explains its misses");
	assert.doesNotMatch(rerun.report, /second reason/);
	const clean = save(triage, triageDocs([answer("broken", "a", "60%"), answers[1]!]));
	assert.equal(clean.done, true, "no misses");
	assert.doesNotMatch(clean.report, /By cue/);
});

test("broken for depends brings the question to ask, and is counted", async () => {
	const verdicts = ["depends", "depends", "fine", "depends"];
	const docs: Docs = {
		doc: triageDoc(["broken", "fine", "broken", "broken"].map((v) => answer(v, "w", "90%"))),
		key: verdicts.map((v, i) => `## ${i + 1}\nverdict: ${v}\ncue: c\nText ${i + 1}.\n`).join("\n"),
		change: "",
	};
	const { report } = save(triage, docs);
	assert.deepEqual(
		report.match(/Text \d\.\n\n {2}Which sentence above the code/g)?.map((m) => m.slice(0, 6)),
		["Text 1", "Text 4"],
	);
	assert.match(report, /\nYou said broken where the answer is depends: 2 of 3\.\n/);
	assert.doesNotMatch(save(triage, triageDocs([answer("fine", "a", "60%"), answer("broken", "b", "95%")])).report, /You said broken where/);

	const printed: string[] = [];
	const typed = ["b", "it looks odd", "80"];
	const terminal = { ask: async () => typed.shift(), print: (s: string) => void printed.push(s) };
	const c = drillCase("x", "a");
	const graded = await runDrill([{ ...c, key: { ...c.key, verdict: "depends" } }], terminal, async () => {});
	assert.match(printed.join("\n"), /Which sentence above the code/);
	assert.match(drillSummary(graded, new Map()), /^You said broken where the answer is depends: 1 of 1\.\n/);
});

test("triage does not skip an open case", () => {
	const r = save(triage, triageDocs([answer("broken", "a", "90"), answer("fine", "b", "90%")]));
	assert.deepEqual(r.outcomes, []);
	assert.match(r.report, /without a percent sign/);
	assert.match(r.report, /Answered early: 2\. An answer counts once the cases before it are answered\./);
	assert.doesNotMatch(save(triage, triageDocs([answer(), answer()])).report, /Answered early/);
});

test("while Next time lines are left, the missed cases are shown in full", () => {
	const docs = triageDocs([answer("fine", "a", "60%"), answer("fine", "b", "95%")]);
	const again = save(triage, docs, save(triage, docs).state);
	assert.match(again.report, /first reason/);
	assert.doesNotMatch(again.report, /second reason/);
	assert.deepEqual([again.answered, again.progress], [true, "Next time lines"]);
});

test("a deleted heading is named, and the case above it does not lock", () => {
	const doc = triageDoc([answer("broken", "a", "90%"), answer()]);
	const lost = save(triage, { ...triageDocs([]), doc: doc.replace("## 2. Case\n", "") });
	assert.match(lost.report, /heading of case 2 is missing/);
	assert.doesNotMatch(lost.report, /is empty/);
	assert.deepEqual(lost.outcomes, []);
	const back = save(triage, { ...triageDocs([]), doc }, lost.state);
	assert.deepEqual(back.outcomes, [{ cue: "zero", caught: true }]);
	assert.deepEqual([back.answered, back.progress], [false, "case 2 of 2"]);
	assert.equal(save(triage, triageDocs([answer(), answer()])).progress, undefined);
});

test("calibration groups answers in bands and leaves empty ones out", () => {
	const g = (sure: number, right: boolean) => ({ cue: "c", sure, right });
	assert.deepEqual(calibration([g(50, true), g(69, false), g(90, true), g(100, true)]), [
		"When you said 50 to 69% you were right 1 of 2.",
		"When you said 90 to 100% you were right 2 of 2.",
	]);
});

test("a triage key needs a known verdict", () => {
	assert.throws(() => parseKey("## 1\nverdict: maybe\n"), /KEY\.md, case 1/);
});

test("a Next time line needs both halves in the learner's words", () => {
	assert.deepEqual(parseLesson("- `off-by-one`: Next time I see i <= n, I check the last index."), {
		cue: "off-by-one",
		text: "Next time I see i <= n, I check the last index.",
	});
	assert.equal(parseLesson("zero: Next time I see ..., I check ..."), undefined);
	assert.equal(parseLesson("zero: Next time I see a zero"), undefined);
	assert.equal(parseLesson("zero: Next time I see a zero, I check"), undefined);
	for (const text of [
		"Next time I see a division, I try the numbers at the limit",
		"next time i see a list i sort the copy first",
		"Next time I see a cache, I'll ask who empties it",
	])
		assert.deepEqual(parseLesson(`zero: ${text}`), { cue: "zero", text });
});

test("change.diff shows changed files whole, removed lines first, and no unchanged file", () => {
	const before = new Map([
		["b.ts", "// promise\n1\n2\n3\n4\n5\n\nold1\nold2\nend\n"],
		["same.ts", "x\n"],
	]);
	const after = new Map([
		["b.ts", "// promise\r\n1\r\n2\r\n3\r\n4\r\n5\r\n\r\nnew1\r\nnew2\r\nend\r\n"],
		["same.ts", "x\n"],
		["a.ts", "added\n"],
	]);
	const change = renderChange(before, after);
	assert.equal(
		change,
		[
			"=== a.ts",
			"   1 +added",
			"",
			"=== b.ts",
			"   1  // promise",
			"   2  1",
			"   3  2",
			"   4  3",
			"   5  4",
			"   6  5",
			"   7",
			"     -old1",
			"     -old2",
			"   8 +new1",
			"   9 +new2",
			"  10  end",
			"",
		].join("\n"),
	);
	assert.deepEqual(changedFiles(change), ["a.ts", "b.ts"]);
	assert.equal(renderChange(after, after), "");
});

const REVIEW_KEY = `## cart.ts:10-11
kind: problem
cue: zero
Problem.

## cart.ts:12
kind: fine
cue: edge
Fine.

## cart.ts:14
kind: style
Style.

## cart.ts:20
kind: problem
cue: late
Late.
`;

test("a comment belongs to the range it is in, and only then to one a line away", () => {
	const at = (line: number, file = "cart.ts"): string | undefined => {
		const e = match([{ file, line, text: "x" }], reviewKey(REVIEW_KEY))[0]![0];
		return e && `${e.kind} ${e.from}`;
	};
	assert.equal(at(11), "problem 10");
	assert.equal(at(12), "fine 12", "a false alarm next to a problem is not a find");
	assert.equal(at(9), "problem 10");
	assert.equal(at(13), undefined, "one line away from a fine and a style entry");
	assert.equal(at(14), "style 14");
	assert.equal(at(15), undefined);
	assert.equal(at(21), "problem 20");
	assert.equal(at(22), undefined);
	assert.equal(at(10, "other.ts"), undefined);
});

test("one line away from a problem and a fine entry, the problem wins", () => {
	const key = reviewKey("## a.ts:3\nkind: fine\ncue: x\n\n## a.ts:5\nkind: problem\ncue: y\n");
	assert.equal(match([{ file: "a.ts", line: 4, text: "x" }], key)[0]![0]?.kind, "problem");
});

const CHANGE = "=== cart.ts\n  10 +a\n     -9\n  62  b\n\n=== z.ts\n  99 +c\n";
const reviewDocs = (comments: string, ready = "yes", next = ""): Docs => ({
	doc: `# PR\n\n## Your comments\n${comments}\n## Next time\n${next}\n## ${SUBMIT}\n${ready}\n`,
	key: REVIEW_KEY,
	change: CHANGE,
});

test("review comments parse in a few shapes, and a typo is reported", () => {
	assert.deepEqual(parseComment("- `cart.ts:10`: starts at 1"), { file: "cart.ts", line: 10, text: "starts at 1" });
	assert.equal(parseComment("cart.ts:10"), undefined);
	const { comments, problems } = readComments(crlf(reviewDocs("cart.ts 10 x\ncar.ts:10 x\ncart.ts:10 x\n").doc), CHANGE);
	assert.equal(comments.length, 1);
	assert.equal(problems.length, 2);
	for (const line of ["cart.ts:10-12 x", "- `cart.ts:10-12`: x", "cart.ts:10\u201312 x"]) {
		assert.deepEqual(
			readComments(reviewDocs(line).doc, CHANGE),
			{ comments: [{ file: "cart.ts", line: 10, text: "x" }], problems: [] },
			line,
		);
	}
	assert.match(save(review, reviewDocs("cart.ts:12-14 x\n")).report, /with 1 false alarm\./, "a range counts as its first line");
	assert.match(
		save(review, reviewDocs("cart.ts:12 x\ncart.ts:12 y\n")).report,
		/with 1 false alarm\./,
		"one fine entry is one false alarm",
	);
	assert.equal(readComments(reviewDocs("cart.ts:62 - too late").doc, CHANGE).problems.length, 0);
});

test("a line past the end of the file is reported before the review locks", () => {
	const sent = save(review, reviewDocs("cart.ts:10 a\ncart.ts:63 b\n"));
	assert.equal(sent.state, "");
	assert.match(sent.report, /Not submitted[\s\S]*"cart\.ts:63 b" names line 63, but cart\.ts has lines 1 to 62/);
	assert.equal(readComments(reviewDocs("cart.ts:0 a").doc, CHANGE).problems.length, 1);
	assert.equal(readComments(reviewDocs("cart.ts:62 a\nz.ts:99 b").doc, CHANGE).problems.length, 0);
	assert.equal(readComments(reviewDocs("gone.ts:5 a").doc, "=== gone.ts\n     -a\n").problems.length, 0, "a deleted file has no numbers");
});

test("a review keeps the first submission, and a typo blocks it", () => {
	for (const ready of ["", "not yet, yes tomorrow"]) assert.equal(save(review, reviewDocs("cart.ts:10 a\n", ready)).state, "", ready);
	assert.notEqual(save(review, reviewDocs("cart.ts:10 a\n", "Yes.")).state, "");
	const typo = save(review, reviewDocs("cart.ts 10 a\n"));
	assert.equal(typo.state, "");
	assert.match(typo.report, /Not submitted/);

	const sent = save(review, reviewDocs("cart.ts:10 a\ncart.ts:12 b\ncart.ts:14 c\ncart.ts:40 d\n"));
	assert.match(sent.report, /found 1 of 2 planted problems, with 1 false alarm\./);
	assert.match(sent.report, /not worth a comment/);
	assert.match(sent.report, /planted nothing here.*\n {2}You wrote: cart\.ts:40 d/);
	assert.match(sent.report, /cart\.ts:10-11 \(zero\): a problem you found\n {2}You wrote: cart\.ts:10 a\n {4}Problem\./);
	assert.match(sent.report, /matches lines, not sentences.*\nIf you meant a problem that is listed as not mentioned/);
	assert.ok(sent.report.indexOf("You found") > sent.report.indexOf("Late."), "the score is below the explanations");
	assert.equal(sent.progress, "Next time lines");
	assert.deepEqual(sent.outcomes, [
		{ cue: "zero", caught: true },
		{ cue: "edge", caught: false },
		{ cue: "late", caught: false },
	]);
	assert.equal(sent.done, false);

	const lines = "edge: Next time I see a, I check b.\nlate: Next time I see c, I check d.\n";
	const later = save(review, reviewDocs("cart.ts:20 now I see it\n", "yes", lines), sent.state);
	assert.equal(later.done, true);
	assert.deepEqual(later.outcomes, []);
	assert.match(later.report, /found 1 of 2/);
	assert.match(later.report, /edited after you submitted them; the first ones/);
	assert.doesNotMatch(sent.report, /edited/);
});

test("a comment next to a fine or style entry is unlisted, not a false alarm", () => {
	const sent = save(review, reviewDocs("cart.ts:13 a\ncart.ts:15 b\n"));
	assert.match(sent.report, /found 0 of 2 planted problems, with 0 false alarms/);
	assert.match(sent.report, /planted nothing here.*\n {2}You wrote: cart\.ts:13 a\n {2}You wrote: cart\.ts:15 b/);
	assert.doesNotMatch(sent.report, /If you meant/, "no false alarm, nothing to correct");
	assert.equal(sent.missed.includes("edge"), false);
});

test("an entry's further lines count exactly, and an extra changes neither score nor cues", () => {
	const key = reviewKey(
		"## a.ts:3\nkind: problem\nalso: 9, 20\ncue: x\n\n## a.ts:10\nkind: fine\ncue: y\n\n## a.ts:30\nkind: extra\ncue: z\n",
	);
	const at = (line: number): string | undefined => match([{ file: "a.ts", line, text: "x" }], key)[0]![0]?.kind;
	assert.deepEqual([9, 10, 11, 20, 21, 30, 31].map(at), ["problem", "fine", undefined, "problem", undefined, "extra", "extra"]);
	assert.throws(() => reviewKey("## a.ts:3\nkind: problem\nalso: 9 and 10\n"), /KEY\.md, a\.ts:3: also/);

	const docs = (comments: string): Docs => ({
		...reviewDocs(comments),
		key: `${REVIEW_KEY}\n## cart.ts:30\nkind: extra\ncue: more\nExtra.\n`,
	});
	const both = "cart.ts:10 a\ncart.ts:20 b\n";
	const without = save(review, docs(both));
	const found = save(review, docs(`${both}cart.ts:30 c\n`));
	assert.match(without.report, /worth knowing\n {4}Extra\./);
	assert.match(found.report, /a good find beyond the planted problems/);
	assert.match(found.report, /found 2 of 2 planted problems, with 0 false alarms/);
	assert.match(save(review, docs("cart.ts:10 a\ncart.ts:30 c\n")).report, /If you meant a problem/);
	assert.deepEqual(found.outcomes, without.outcomes);
	assert.equal(found.done, true);
});

const SHARED_KEY =
	"## cart.ts:10\nkind: problem\nalso: 30\ncue: x\nFirst.\n\n## cart.ts:20\nkind: problem\nalso: 30, 40\ncue: y\nSecond.\n\n## cart.ts:50\nkind: problem\nalso: 40\ncue: z\nThird.\n\n## cart.ts:60\nkind: fine\ncue: w\nFine.\n";

test("a comment on a line of several problems counts for one, and the others are to check", () => {
	const key = reviewKey(SHARED_KEY);
	const at = (line: number): string =>
		match([{ file: "cart.ts", line, text: "t" }], key)[0]!
			.map((e) => e.cue)
			.join();
	assert.deepEqual([10, 11, 30, 31, 40, 60].map(at), ["x", "x", "x,y", "", "y,z", "w"]);
	assert.equal(sharedNote(3), "this line belongs to 3 problems; check that your comment names them all");

	const sent = save(review, { ...reviewDocs("cart.ts:10 one\ncart.ts:30 both\n"), key: SHARED_KEY });
	const note = "You wrote: cart.ts:30 both\n  this line belongs to two problems; check that your comment names both\n";
	assert.equal(sent.report.split(note).length - 1, 2, "under both problems");
	assert.match(sent.report, /First\.[\s\S]*Second\./);
	assert.match(sent.report, /found 2 of 3 planted problems, with/, "line 10 is the first problem, so line 30 is the second");
	assert.doesNotMatch(sent.report, /to check/);
	assert.deepEqual(sent.missed, ["z"]);
	assert.deepEqual(
		sent.outcomes,
		[
			{ cue: "x", caught: true },
			{ cue: "z", caught: false },
		],
		"a cue found only through a shared line is not settled",
	);
	assert.doesNotMatch(save(review, reviewDocs("cart.ts:10 a\n")).report, /belongs to|to check/);
});

test("the score counts a comment on a shared line once, and calls nothing there missed", () => {
	const send = (comments: string) => save(review, { ...reviewDocs(comments), key: SHARED_KEY });
	const one = send("cart.ts:30 a\ncart.ts:50 b\n");
	assert.match(one.report, /found 2 of 3 planted problems, 1 to check, with 0 false alarms\./);
	assert.match(
		one.report,
		/cart\.ts:20 \(y\): a problem to check yourself: does your comment name it\?\n {2}You wrote: cart\.ts:30 a\n.*\n {4}Second\./,
	);
	assert.match(one.report, /If yours names more of them, count those as found too/);
	assert.doesNotMatch(one.report, /did not mention/);
	assert.deepEqual([one.done, one.missed], [true, []], "no Next time line for a problem that may be found");
	assert.deepEqual(one.outcomes, [{ cue: "z", caught: true }], "drill still asks for both cues of the shared line");

	for (const [comments, want] of [
		["cart.ts:30 a\ncart.ts:30 b\n", "2 of 3 planted problems, with"],
		["cart.ts:30 a\ncart.ts:20 b\n", "2 of 3 planted problems, with"],
		["cart.ts:30 a\n", "1 of 3 planted problems, 1 to check, with"],
		["cart.ts:30 a\ncart.ts:40 b\n", "2 of 3 planted problems, 1 to check, with"],
		["cart.ts:10 a\ncart.ts:10 b\n", "1 of 3 planted problems, with"],
	] as const) {
		assert.ok(send(comments).report.includes(`You found ${want}`), comments);
	}

	const listed = send("cart.ts:30 a\ncart.ts:50 b\ncart.ts:60 c\n");
	assert.match(listed.report, /1 to check, with 1 false alarm\./);
	assert.doesNotMatch(listed.report, /listed as not mentioned/, "no problem is listed so");
});

test("on a shared line, the problem with the line in its heading is the one found", () => {
	const key = "## cart.ts:20\nkind: problem\nalso: 30\ncue: x\nFirst.\n\n## cart.ts:30\nkind: problem\ncue: y\nSecond.\n";
	const { report } = save(review, { ...reviewDocs("cart.ts:30 a\n"), key });
	assert.match(report, /cart\.ts:20 \(x\): a problem to check/);
	assert.match(report, /cart\.ts:30 \(y\): a problem you found/);
	assert.match(report, /found 1 of 2 planted problems, 1 to check/);
});

test("a line may belong to several problems, but not to a problem and a fine entry", () => {
	assert.deepEqual(clashes(reviewKey(SHARED_KEY)), []);
	assert.deepEqual(clashes(reviewKey(SHARED_KEY.replace("also: 40\n", "also: 40, 60\n"))), [
		"cart.ts:60 belongs to the problem at cart.ts:50 and to the fine entry at cart.ts:60",
	]);
});

test("a problem may have its cause in another file", () => {
	const key = reviewKey(
		"## a.test.ts:32\nkind: problem\nalso: 31, 33-34, 40, a.ts:7-8\ncue: x\n\n## a.test.ts:50\nkind: problem\nalso: a.ts:8\ncue: y\n\n## a.ts:20\nkind: fine\ncue: z\n",
	);
	assert.deepEqual(key.map(covers), ["a.test.ts:31-34", "a.test.ts:50", "a.ts:20"]);
	const at = (file: string, line: number): string =>
		match([{ file, line, text: "t" }], key)[0]!
			.map((e) => e.cue)
			.join();
	assert.deepEqual(
		[6, 7, 8, 9, 32, 40].map((n) => at("a.ts", n)),
		["", "x", "x,y", "", "", ""],
	);
	assert.deepEqual(
		[7, 34].map((n) => at("a.test.ts", n)),
		["", "x"],
	);

	const sent = save(review, {
		doc: reviewDocs("a.ts:2 the cause\na.ts:4 odd\n").doc,
		key: "## a.test.ts:2\nkind: problem\nalso: 3, a.ts:1-2\ncue: x\nFirst.\n\n## a.ts:4\nkind: fine\ncue: y\nFine.\n",
		change: "=== a.test.ts\n   3 +z\n\n=== a.ts\n   4 +d\n",
	});
	assert.match(sent.report, /a\.test\.ts:2-3 \(x\): a problem you found\n {2}You wrote: a\.ts:2 the cause\n/);
	assert.match(sent.report, /found 1 of 1 planted problems, with 1 false alarm\./);
	assert.match(sent.report, /write one line for each of these cues, in this form:\n {2}y: Next time I see/);
	assert.doesNotMatch(sent.report, /you missed|did not mention| x: Next time/, "nothing was missed, the cue is that of a false alarm");
});

test("a key names only lines that a learner can comment on", () => {
	const length = new Map([
		["a.ts", 20],
		["a.test.ts", 50],
		["same.ts", 9],
	]);
	const entry = (also: string) => reviewKey(`## a.test.ts:3\nkind: problem\nalso: ${also}\ncue: x\n\n## a.ts:20\nkind: fine\ncue: y\n`);
	for (const [also, want] of [
		["", []],
		["5, 50, a.ts:1-19", []],
		["51", ["a.test.ts:3: there is no line a.test.ts:51, the file has 50 lines"]],
		["0", ["a.test.ts:3: there is no line a.test.ts:0, the file has 50 lines"]],
		["a.ts:19-21", ["a.test.ts:3: there is no line a.ts:21, the file has 20 lines"]],
		["b.ts:1-2", ["a.test.ts:3: there is no b.ts in testdata/after"]],
		["same.ts:1", ["a.test.ts:3: change.diff leaves out same.ts, because it did not change"]],
	] as const) {
		assert.deepEqual(misplaced(entry(also), length, ["a.ts", "a.test.ts"]), want, also);
	}
	assert.throws(() => entry("6-5"), /KEY\.md, a\.test\.ts:3: also is "6-5", want lines such as/);
	assert.deepEqual(clashes(entry("a.ts:19-20")), ["a.ts:20 belongs to the problem at a.test.ts:3 and to the fine entry at a.ts:20"]);
});

test("a Next time line that is not accepted gets the reason, and only then", () => {
	const answers = [answer("fine", "a", "60%"), answer("fine", "b", "95%")];
	const report = (next: string): string => save(triage, triageDocs(answers, next)).report;
	assert.match(
		report("zero: I will look at the zero\n"),
		/Your line for zero does not count yet.*"Next time I see".*as in "I check" or "I try"/,
	);
	assert.match(report("Next time I see || I check zero\n"), /does not count yet/);
	assert.doesNotMatch(report(""), /does not count yet/);
	assert.doesNotMatch(report("non-zero: Next time I see a, I check b\n"), /does not count yet/);
	assert.equal(save(triage, triageDocs(answers, "zero: The next time I see ||, I check 0\n")).done, true);
});

test("a triage text may not point at a case by number, but code may have one", () => {
	const problems = (context: string, text: string): number =>
		referenceProblems(parseCases(`## 1. Codes\n${context}\n\`\`\`ts\ncase 404:\n\`\`\`\n`), [{ n: 1, verdict: "fine", cue: "x", text }])
			.length;
	assert.equal(problems("In case of doubt.", "The `case 404:` branch returns."), 0);
	assert.equal(problems("As in Case 3.", "Fine."), 1);
	assert.equal(problems("For the list.", "Unlike cases\n2 and 3."), 1);
});

const firstDocs = (moves: [string, string][], cause = "", next = ""): Docs => ({
	doc: `# Slow\n\nChecks:\n\na. Logs (1 min)\nb. Profile (1 h)\n\nCauses:\n\n1. Index\n2. Deploy\n\n${Array.from({ length: 5 }, (_, i) => `## Move ${i + 1}\nExpect: ${moves[i]?.[0] ?? ""}\nCheck: ${moves[i]?.[1] ?? ""}\n\n`).join("")}## Cause\nCause: ${cause}\n\n## Next time\n${next}`,
	key: "## a\ncost: 1 min\nShows A.\n\n## b\ncost: 1 h\nShows B.\n\n## cause 1\nverdict: right\nYes.\n\n## cause 2\nverdict: wrong\nNo.\n\n## order\nmoves: a\ncue: slow\nCheap first.\n",
	change: "",
});

test("a first move locks on Expect and one listed letter", () => {
	assert.deepEqual([...parseFirst(crlf(firstDocs([]).doc)).checks.keys()], ["a", "b"]);
	const moves = (m: [string, string][]): number => first.parse(save(first, firstDocs(m)).state).moves.length;
	assert.equal(moves([["x", "A"]]), 1);
	assert.equal(moves([["x", "a."]]), 1);
	assert.equal(moves([["", "a"]]), 0);
	assert.equal(moves([["x", "z"]]), 0);
	assert.equal(moves([["x", "a, b"]]), 0);
	assert.equal(
		moves([
			["x", "a"],
			["y", "a"],
		]),
		1,
		"a check runs once",
	);
	const one = save(first, firstDocs([["x", "a"]]));
	assert.match(one.report, /Shows A\./);
	assert.match(
		save(first, firstDocs([["changed", "a"]]), one.state).report,
		/Move 1 was edited after it locked; what you wrote first counts\./,
	);
	assert.doesNotMatch(save(first, firstDocs([["x", "a"]]), one.state).report, /edited/);
});

test("a listed cause may run over two lines, and the paragraph below is not part of it", () => {
	const { causes } = parseFirst(crlf("# T\n\nCauses:\n\n1. Index\n   is missing\n\n2. Deploy\n\nBefore each move, write.\n"));
	assert.deepEqual([...causes.values()], ["Index is missing", "Deploy"]);
});

test("the first cause counts, and it needs a result from an earlier run", () => {
	assert.deepEqual(first.parse(save(first, firstDocs([], "1")).state).causes, []);
	const early = save(first, firstDocs([["x", "a"]], "2"));
	assert.deepEqual([first.parse(early.state).causes, early.outcomes, early.done], [[], [], false]);
	assert.match(early.report, /Shows A\.[\s\S]*before you had seen a result/);
	const wrong = save(first, firstDocs([["x", "a"]], "2."), early.state);
	assert.deepEqual(wrong.outcomes, [{ cue: "slow", caught: false }]);
	assert.match(wrong.report, /Cause 2 is not the one: /);

	const right = save(first, firstDocs([["x", "b"]], "1"), wrong.state);
	assert.deepEqual(right.outcomes, []);
	assert.equal(right.done, false);
	assert.match(right.report, /You used 1 move \(a\)/, "the edited move does not count");
	assert.match(right.report, /Shows B\./, "unused checks are revealed");
	assert.equal(save(first, firstDocs([["x", "a"]], "1", "slow: Next time I see x, I check y.\n"), right.state).done, true);
	assert.equal(save(first, firstDocs([["x", "a"]], "1"), early.state).done, true, "right at once");
});

test("a check of the reference that was not run is named, whatever the number of moves", () => {
	const two = (moves: [string, string][]): string => {
		const docs = { ...firstDocs(moves, "1"), key: firstDocs([]).key.replace("moves: a", "moves: a, b") };
		return save(first, docs, save(first, docs).state).report;
	};
	assert.match(two([["x", "a"]]), /The reference also runs check b\. Did your checks rule out every other cause\?/);
	assert.match(two([["x", "b"]]), /The reference also runs check a\./);
	const docs = firstDocs(
		[
			["x", "a"],
			["y", "b"],
		],
		"1",
	);
	docs.doc = docs.doc.replace("b. Profile (1 h)", "b. Profile (1 h)\nc. Heap (2 h)");
	docs.key = docs.key.replace("moves: a", "moves: a, c").replace("## cause 1", "## c\ncost: 2 h\nShows C.\n\n## cause 1");
	assert.match(save(first, docs, save(first, docs).state).report, /You used 2 moves[\s\S]*The reference also runs check c\./);
	const all: [string, string][] = [
		["x", "a"],
		["y", "b"],
	];
	assert.doesNotMatch(two(all), /The reference also runs/);
});

test("after every check, only the cause is left to name", () => {
	const all: [string, string][] = [
		["x", "a"],
		["y", "b"],
	];
	const none = save(first, firstDocs(all));
	assert.match(none.report, /\n\nYou have run every check\. Name the cause\.$/);
	const wrong = save(first, firstDocs(all, "2"), none.state).report;
	assert.match(wrong, /Cause 2 is not the one[\s\S]*You have run every check\. Name the cause\.$/);
	assert.doesNotMatch(wrong, /another move/);
	assert.doesNotMatch(save(first, firstDocs([["x", "a"]])).report, /every check/);
});

const cue = (due: string, line = ""): Cue => ({ seen: 1, caught: 0, box: 0, due, line });

test("a catch waits longer each time and a miss is due now", () => {
	let cues: Cues = new Map();
	const dues: string[] = [];
	for (const caught of [true, true, true, true, true, true, false]) {
		cues = applyOutcome(cues, { cue: "zero", caught }, "2026-12-22");
		dues.push(cues.get("zero")!.due);
	}
	assert.deepEqual(dues, ["2026-12-23", "2026-12-25", "2026-12-29", "2027-01-07", "2027-01-26", "2027-01-26", "2026-12-22"]);
	assert.deepEqual([cues.get("zero")!.seen, cues.get("zero")!.caught, cues.get("zero")!.box], [7, 6, 0]);
});

test("due cues come first, then unseen ones, then the nearest due", () => {
	const cues: Cues = new Map([
		["far", cue("2027-02-01")],
		["near", cue("2026-12-23")],
		["today", cue("2026-12-22")],
		["old", cue("2026-12-01")],
	]);
	assert.deepEqual(
		orderCues(["far", "new", "near", "today", "old"], cues, "2026-12-22", () => 0),
		["old", "today", "new", "near", "far"],
	);
});

test("a damaged cues.json is not read as progress", () => {
	assert.throws(() => parseCues("{"), /damaged/);
	assert.throws(() => parseCues('{"zero": {"seen": 1}}'), /damaged.*zero/);
});

const drillCase = (id: string, cueId: string, met = false, verdict: Verdict = "fine"): DrillCase => ({
	id,
	title: "Case",
	prompt: ["f();"],
	key: { n: 1, verdict, cue: cueId, text: "Because." },
	met,
});
const pick = (pool: DrillCase[], cues: Cues = new Map(), shown = new Map<string, string>()): string[] =>
	selectCases(pool, cues, shown, "2026-12-22", () => 0).map((c) => c.id);

test("a drill takes at most two cases of a cue unless it would be short", () => {
	const a = ["a1", "a2", "a3", "a4"].map((id) => drillCase(id, "a"));
	const mixed = pick([...a, drillCase("b1", "b"), drillCase("b2", "b"), drillCase("c1", "c")]);
	assert.equal(mixed.length, 5);
	assert.equal(mixed.filter((id) => id.startsWith("a")).length, 2);
	assert.equal(pick([...a, drillCase("b1", "b")]).length, 5);
	assert.deepEqual(pick([]), []);
});

test("within a cue, new cases come before met ones, then the least recently shown", () => {
	const pool = [drillCase("recent", "a"), drillCase("old", "a"), drillCase("met", "a", true), drillCase("new", "a")];
	const shown = new Map([
		["recent", "2026-12-20"],
		["old", "2026-11-01"],
	]);
	assert.deepEqual(pick(pool, new Map(), shown), ["new", "met", "old", "recent"]);
});

test("a second drill on one day asks new cases first, even for a cue that was missed", () => {
	const pool = [..."123"].flatMap((n) => [drillCase(`a${n}`, "a"), drillCase(`b${n}`, "b")]);
	const cues: Cues = new Map([
		["a", cue("2026-12-22")],
		["b", cue("2026-12-25")],
	]);
	const shown = new Map(["a1", "a2", "b1"].map((id) => [id, "2026-12-22"]));
	assert.deepEqual(pick(pool, cues, shown).slice(0, 3), ["a3", "b2", "b3"]);
	assert.equal(pick(pool, cues, shown).length, 5, "repeats fill up a short drill");
	const all = new Map([...shown, ["a3", "2026-12-21"], ["b2", "2026-12-21"], ["b3", "2026-12-21"]]);
	assert.equal(pick(pool, cues, all)[0], "a3", "a case from yesterday is no repeat");
});

test("the only case of a cue does not come back on the same day", () => {
	const pool = [drillCase("a1", "a"), drillCase("b1", "b"), drillCase("b2", "b")];
	const shown = new Map(["a1", "b1"].map((id) => [id, "2026-12-22"]));
	assert.deepEqual(pick(pool, new Map(), shown), ["b2", "b1"]);
	assert.deepEqual(pick([pool[0]!], new Map(), shown), []);
	assert.deepEqual(pick([pool[0]!], new Map(), new Map([["a1", "2026-12-21"]])), ["a1"]);
});

test("a drill asks again after a bad answer and stops when the input ends", async () => {
	const typed = ["maybe", "f", "", "ok", "40%", "80 %", "D.", "the caller"];
	const asked: string[] = [];
	const printed: string[] = [];
	const saved: string[] = [];
	const terminal = {
		ask: async (prompt: string) => {
			asked.push(prompt);
			return typed.shift();
		},
		print: (s: string) => void printed.push(s),
	};
	const graded = await runDrill(
		[drillCase("x", "a"), drillCase("y", "b")],
		terminal,
		async (c, right) => void saved.push(`${c.id} ${right}`),
	);
	assert.deepEqual(graded, [{ cue: "a", sure: 80, right: true }]);
	assert.deepEqual(saved, ["x true"]);
	assert.match(printed.join("\n"), /the answer is fine\.\n {4}you said: ok\n\n {4}Because\./);
	assert.match(printed.join("\n"), /one of the three words[\s\S]*A few words are enough[\s\S]*from 50[\s\S]*Because\.[\s\S]*input ended/);
	const [verdict, why, sure] = ["fine, broken or depends? ", "why? ", "how sure, 50 to 100? "];
	assert.deepEqual(asked, [verdict, verdict, why, why, sure, sure, verdict, "which one fact decides it? ", sure]);
});

test("the drill summary is also true for a fine case that was called broken", async () => {
	const typed = ["broken", "it looks odd", "80"];
	const terminal = { ask: async () => typed.shift(), print: () => {} };
	const summary = drillSummary(await runDrill([drillCase("x", "a")], terminal, async () => {}), new Map());
	assert.match(summary, /The cues of the cases you got wrong, in your own words where you wrote them down:\n {2}a: /);
	assert.doesNotMatch(summary, /you missed/);
});

test("the drill summary repeats the learner's own line for a miss", () => {
	const cues: Cues = new Map([["a", cue("2026-12-22", "Next time I see x, I check y.")]]);
	const miss = [{ cue: "a", sure: 90, right: false }];
	assert.match(drillSummary(miss, cues), /own words where you wrote them down:\n {2}a: Next time I see x, I check y\.\n\nScore: 0 of 1\.$/);
	assert.match(
		drillSummary(miss, new Map()),
		/\n {2}a: You have not written a note for this cue yet\. guides\/instincts\.md has its row\.\n/,
	);
});

test("a shipped document is blank, and matches its solution apart from the answers", () => {
	const blank = triageDoc([answer(), answer()]);
	const solved = triageDoc([answer("fine", "a\nb", "90%"), answer("broken", "x", "80%")], "zero: Next time I see a, I check b.\n");
	assert.equal(firstAnswer(crlf(blank), "TRIAGE.md"), undefined);
	assert.equal(firstAnswer(solved, "TRIAGE.md"), "Verdict: fine");
	assert.deepEqual(withoutAnswers(solved, "TRIAGE.md"), withoutAnswers(blank, "TRIAGE.md"));
	assert.equal(firstAnswer(reviewDocs("cart.ts:1 x\n", "").doc, "REVIEW.md"), "cart.ts:1 x");
	assert.equal(firstAnswer(reviewDocs("", "").doc, "REVIEW.md"), undefined);
});

test("a snippet has to stand in its proof line for line", () => {
	const source = "import x;\r\nfunction f() {\r\n\r\n\t// @ts-expect-error wrong on purpose\r\n\treturn 1;\r\n}\r\n";
	assert.equal(appearsIn(["function f() {", "  return 1;", "}"], source), true);
	assert.equal(appearsIn(["function f() {", "}"], source), false);
	assert.equal(appearsIn(["function f() {", "  return 2;", "}"], source), false);
});

test("the cue table is read past escaped pipes, and its coverage is checked", () => {
	const rows = parseInstincts(
		"| Id | Cue | Exercises |\n| --- | --- | --- |\n| `zero` | `a \\|\\| b` | `01/a`, `01/b`, `02/a`, `03/a` |\n",
	);
	assert.deepEqual(rows, [{ id: "zero", exercises: ["01/a", "01/b", "02/a", "03/a"] }]);
	const existing = ["01/a", "01/b", "02/a", "03/a", "04/a"];
	assert.deepEqual(coverageProblems(rows, existing, new Map()), []);
	assert.equal(coverageProblems(rows, existing, new Map([["zero", new Set(["04/a"])]])).length, 1);
	assert.equal(coverageProblems(rows, existing.slice(1), new Map()).length, 2, "a missing exercise, so too few");
});

test("the size of a set, the mix of a review and the solved moves are checked", () => {
	assert.deepEqual(
		[3, 4, 12, 13].map((n) => sizeProblems(n, true).length),
		[1, 0, 0, 1],
	);
	assert.deepEqual(
		[7, 8, 12, 13].map((n) => sizeProblems(n, false).length),
		[1, 0, 0, 1],
	);
	const kinds = (...all: string[]) => mixProblems(all.map((kind) => ({ kind }))).length;
	assert.equal(kinds("problem", "problem", "fine"), 0);
	assert.equal(kinds("problem", "fine"), 1);
	assert.equal(kinds("problem", "problem", "style"), 1);
	const move = (check: string) => ({ expect: "x", check });
	assert.deepEqual(orderProblems([move("a"), move("d"), move("")], ["a", "d"]), []);
	assert.equal(orderProblems([move("d"), move("a")], ["a", "d"]).length, 1);
	assert.equal(orderProblems([move("a")], ["a", "d"]).length, 1);
});

test("verify judgement names each place in a key that cannot be read", () => {
	const review = "# Key\n\n## a.ts:3-4\nkind: problem\nalso: 5, 7-8, b.ts:9\ncue: x-y\nText.\n";
	const first = "# Key\n\n## a\ncost: an hour\nText.\n\n## cause 1\nverdict: right\nText.\n\n## order\nmoves: a, b\ncue: x\nText.\n";
	const rows: [string, DocumentFile, string, string, string, string[]][] = [
		["good review", "REVIEW.md", review, "", "", []],
		["good first move", "FIRST.md", first, "", "", []],
		["good triage", "TRIAGE.md", "# Key\n\n## 1\n\nverdict: fine\ncue: x\n\nText.\n```\n## 2\nalso: x\n```\n", "", "", []],
		[
			"every also entry",
			"REVIEW.md",
			review,
			"5, 7-8, b.ts:9",
			"24}, {b.ts:9}, 8-7,",
			[
				'KEY.md:5: also has "24}", want lines such as 50, 61-63, other.ts:31-32',
				'KEY.md:5: also has "{b.ts:9}", want lines such as 50, 61-63, other.ts:31-32',
				'KEY.md:5: also has "8-7", want lines such as 50, 61-63, other.ts:31-32',
				'KEY.md:5: also has "", want lines such as 50, 61-63, other.ts:31-32',
			],
		],
		[
			"a skipped entry",
			"REVIEW.md",
			review,
			"## a.ts:3-4",
			"## {a.ts|x}",
			['KEY.md:3: the heading "{a.ts|x}" is not file:line or file:line-line'],
		],
		[
			"a mistyped field",
			"REVIEW.md",
			review,
			"also:",
			"alos:",
			[
				'KEY.md:5: "alos: 5, 7-8, b.ts:9" is read as text. The fields here are kind, also, cue, right below the heading',
				'KEY.md:6: "cue: x-y" is read as text. The fields here are kind, also, cue, right below the heading',
			],
		],
		[
			"a field without its colon",
			"REVIEW.md",
			review,
			"cue: x-y",
			"cue x-y",
			['KEY.md:6: "cue x-y" is read as text. The fields here are kind, also, cue, right below the heading'],
		],
		["bad kind", "REVIEW.md", review, "problem", "bug", ['KEY.md:4: kind is "bug", want problem, extra, fine or style']],
		["no kind", "REVIEW.md", review, "kind: problem\n", "", ['KEY.md:3: there is no kind below "a.ts:3-4"']],
		[
			"a field twice",
			"REVIEW.md",
			review,
			"cue: x-y",
			"also: 9\ncue: {x}",
			["KEY.md:6: also is there twice", 'KEY.md:7: cue is "{x}", want one cue such as weak-test'],
		],
		["an empty field", "REVIEW.md", review, " 5, 7-8, b.ts:9", "", ["KEY.md:5: also is empty"]],
		[
			"a heading without its space",
			"FIRST.md",
			first,
			"## cause",
			"##cause",
			[
				'KEY.md:7: "##cause 1" is not read as a heading, which starts with "## "',
				'KEY.md:8: "verdict: right" is read as text. The fields here are cost, right below the heading',
			],
		],
		[
			"a cause without a number",
			"FIRST.md",
			first,
			"## cause 1\nverdict: right\n",
			"## cause\n",
			['KEY.md:7: the heading "cause" is not a check letter, "cause N" or "order"'],
		],
		["bad verdict of a cause", "FIRST.md", first, "right", "Right", ['KEY.md:8: verdict is "Right", want right or wrong']],
		["bad moves", "FIRST.md", first, "a, b", "a, {b}", ['KEY.md:12: moves has "{b}", want check letters such as b, d']],
		["a heading twice", "FIRST.md", first, "## order", "## a\n## order", ['KEY.md:11: the heading "a" is there twice']],
		["an open fence", "FIRST.md", first, "Text.", "```", ["KEY.md:5: this ``` fence is not closed, so no heading below it is read"]],
	];
	for (const [name, file, doc, from, to, want] of rows) assert.deepEqual(unreadableKey(doc.replace(from, to), file), want, name);
});

test("verify judgement names each heading and answer line that a document lacks", () => {
	const triage = "# T\n\n## 1. One\n\nx\n\nVerdict:\nWhy:\nSure:\n\n## Next time\n";
	const review = `# R\n\n## Your comments\n\n## Next time\n\n## ${SUBMIT}\n`;
	const first = `# F\n\n${[1, 2, 3, 4, 5].map((n) => `## Move ${n}\n\nExpect:\nCheck:\n\n`).join("")}## Cause\n\nCause:\n\n## Next time\n`;
	const rows: [DocumentFile, string, string, string, string[]][] = [
		["TRIAGE.md", triage, "", "", []],
		["REVIEW.md", review, "", "", []],
		["FIRST.md", first, "", "", []],
		["TRIAGE.md", triage, "1. One", "1 One", ['TRIAGE.md:3: the heading "1 One" is not a case, such as "1. A title"']],
		["TRIAGE.md", triage, "Why:", "Why", ['TRIAGE.md:3: there is no line "Why:" below "1. One"']],
		[
			"REVIEW.md",
			review,
			"Your comments",
			"Comments",
			[
				`REVIEW.md:3: the heading "Comments" is not one of Your comments, Next time, ${SUBMIT}`,
				'REVIEW.md: the heading "Your comments" is missing',
			],
		],
		[
			"FIRST.md",
			first,
			"## Move 5",
			"## Move 6",
			[
				'FIRST.md:23: the heading "Move 6" is not one of Move 1, Move 2, Move 3, Move 4, Move 5, Cause, Next time',
				'FIRST.md: the heading "Move 5" is missing',
			],
		],
	];
	for (const [file, doc, from, to, want] of rows) assert.deepEqual(unreadableDoc(doc.replace(from, to), file, false), want, to);
	assert.deepEqual(unreadableDoc("# D\n\n## 1. One\n\nx\n", "TRIAGE.md", true), []);
});
