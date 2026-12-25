// `verify judgement`: every document exercise and drill parses, ships blank,
// and is proven by code that runs. Also the cue table in guides/instincts.md.
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { styleText } from "node:util";
import { exercises, test, typecheck } from "./check.ts";
import { NEXT_TIME, parseLesson } from "./cues.ts";
import { renderChange } from "./diff.ts";
import { drillDirs } from "./drill.ts";
import * as first from "./first.ts";
import { currentPack } from "./pack.ts";
import { type DocumentFile, documentOf, filesUnder, isTest, nameOf, REPO, ROOT, readOptional, solutionOf } from "./paths.ts";
import * as review from "./review.ts";
import { STILL_MANY, sayIfSlow } from "./start.ts";
import { unreadableDoc, unreadableKey } from "./strict.ts";
import { indent, isFence, labelled, lines, parts, SUBMIT } from "./text.ts";
import * as triage from "./triage.ts";

const LABELS: Record<DocumentFile, readonly string[]> = {
	"TRIAGE.md": triage.ANSWER_LABELS,
	"REVIEW.md": [],
	"FIRST.md": [...first.MOVE_LABELS, first.CAUSE],
};

/** The non-blank lines of a document with every answer taken out, so two copies can be compared. */
export function withoutAnswers(doc: string, file: DocumentFile): string[] {
	const { intro, parts: all } = parts(doc);
	const out = intro.map((l) => l.trimEnd());
	for (const { heading, body } of all) {
		out.push(`## ${heading}`);
		if (file === "REVIEW.md" && (heading === review.COMMENTS || heading === SUBMIT)) continue;
		let answering = false;
		let fenced = false;
		for (const line of body) {
			if (!answering && isFence(line)) fenced = !fenced;
			const label = fenced ? undefined : labelled(line, LABELS[file])?.label;
			if (label !== undefined) {
				answering = true;
				out.push(`${label}:`);
			} else if (!answering && !(heading === NEXT_TIME && parseLesson(line) !== undefined)) out.push(line.trimEnd());
		}
	}
	return out.filter((l) => l !== "");
}

/** The first answer line of a document that should ship without any, or undefined when it is blank. */
export function firstAnswer(doc: string, file: DocumentFile): string | undefined {
	const want = withoutAnswers(doc, file);
	return lines(doc)
		.map((l) => l.trimEnd())
		.filter((l) => l !== "")
		.find((l, i) => l !== want[i]);
}

/** Problems with the shipped copy of a document exercise. */
export async function blankProblems(dir: string): Promise<string[]> {
	const file = await documentOf(dir);
	if (file === undefined) return [];
	const answer = firstAnswer((await readOptional(join(dir, file))) ?? "", file);
	return answer === undefined ? [] : [`${file} is not blank: "${answer.trim()}"`];
}

/**
 * True when every line of the snippet stands in the source in order with
 * nothing between, ignoring indentation and blank lines. The source may have
 * `@ts-expect-error` comments the snippet leaves out: they would give the answer away.
 */
export function appearsIn(snippet: string[], source: string): boolean {
	const code = (ls: string[]): string[] => ls.map((l) => l.trim()).filter((l) => l !== "");
	const want = code(snippet);
	const all = code(lines(source));
	const has = (have: string[]): boolean => have.some((_, i) => want.every((l, j) => have[i + j] === l));
	return has(all) || has(all.filter((l) => !l.startsWith("// @ts-expect-error")));
}

export interface CueRow {
	id: string;
	exercises: string[];
}

/** The cue table of instincts.md: ids in the first column, exercise paths in the last, both in backticks. */
export function parseInstincts(text: string): CueRow[] {
	return lines(text).flatMap((line) => {
		if (!line.trimStart().startsWith("|")) return [];
		const cells = line
			.trim()
			.replace(/^\||\|$/g, "")
			.split(/(?<!\\)\|/)
			.map((c) => c.trim());
		const id = /^`([^`]+)`$/.exec(cells[0]!);
		return id === null ? [] : [{ id: id[1]!, exercises: [...cells.at(-1)!.matchAll(/`([^`]+)`/g)].map((m) => m[1]!) }];
	});
}

/** Problems with the cue table, given the exercises that exist and the cues each KEY.md uses. */
export function coverageProblems(rows: CueRow[], existing: string[], used: Map<string, Set<string>>): string[] {
	const out: string[] = [];
	const seen = new Set<string>();
	for (const { id, exercises: listed } of rows) {
		if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) out.push(`cue \`${id}\` is not kebab-case`);
		if (seen.has(id)) out.push(`cue \`${id}\` has two rows`);
		seen.add(id);
		for (const e of listed) if (!existing.includes(e)) out.push(`cue \`${id}\` lists ${e}, which does not exist`);
		const real = new Set(listed.filter((e) => existing.includes(e)));
		const chapters = new Set([...real].map((e) => e.split("/")[0]));
		if (real.size < 4) out.push(`cue \`${id}\` lists ${real.size} exercises, want at least 4`);
		if (chapters.size < 3) out.push(`cue \`${id}\` covers ${chapters.size} chapters, want at least 3`);
		for (const e of used.get(id) ?? [])
			if (!listed.includes(e)) out.push(`cue \`${id}\` is used by the KEY.md of ${e}, which its row does not list`);
	}
	return out;
}

/** A document exercise, or a drill, whose files all sit in one directory. */
interface Target {
	name: string;
	dir: string;
	/** Where KEY.md and testdata/ are. */
	home: string;
	file: DocumentFile;
	drill: boolean;
}

/** What one target's files say: the problems, and the cues its KEY.md uses. */
interface Findings {
	problems: string[];
	cues: string[];
}

// In characters.
const EXPLANATION_MIN = 100;

const explanationProblems = (at: string, text: string): string[] =>
	text.length >= EXPLANATION_MIN ? [] : [`${at}: the explanation has ${text.length} characters, want at least ${EXPLANATION_MIN}`];

const excerpt = (output: string): string => indent(lines(output).slice(0, 12).join("\n"));

/** Type-checks a directory of real code and runs every test under it. */
async function runProblems(dir: string, what: string): Promise<string[]> {
	const tests = (await filesUnder(dir)).filter(isTest);
	if (tests.length === 0) return [`${what} has no *.test.ts`];
	const types = await typecheck(dir);
	if (types !== undefined) return [`${what} does not type-check:\n${excerpt(types)}`];
	// One process at a time: a set has up to a dozen test files, and small machines run this too.
	const out = await test(dir, tests, ["--test-concurrency=1"]);
	return out === undefined ? [] : [`${what} fails its tests:\n${excerpt(out)}`];
}

async function readTree(dir: string): Promise<Map<string, string>> {
	const out = new Map<string, string>();
	for (const f of await filesUnder(dir)) out.set(f, await readFile(join(dir, f), "utf8"));
	return out;
}

const caseDir = (n: number): string => `c${String(n).padStart(2, "0")}`;

const CODE_LANG = "ts";
/** A log or program output: shown to the learner, not proven. */
const TEXT_LANG = "text";

function caseProblems(c: triage.Case, sources: Map<string, string>): string[] {
	const at = `case ${c.n}`;
	if (c.unclosed) return [`${at}: a code fence is not closed`];
	const out: string[] = [];
	if (c.context.length === 0) out.push(`${at} has no line of context`);
	if (c.snippets.length === 0) out.push(`${at} has no code fence`);
	for (const s of c.snippets) {
		if (s.lang !== CODE_LANG && s.lang !== TEXT_LANG) out.push(`${at}: fence language is "${s.lang}", want ts, or text for a log`);
	}
	const code = c.snippets.filter((s) => s.lang !== TEXT_LANG);
	const count = code.reduce((n, s) => n + s.code.length, 0);
	if (code.length > 0 && (count < 3 || count > 25)) out.push(`${at}: the snippet has ${count} lines, want 3 to 25`);
	const own = [...sources].filter(([f]) => f.startsWith(`${caseDir(c.n)}/`));
	if (code.length > 0 && !own.some(([f]) => isTest(f))) out.push(`${at}: testdata/proof/${caseDir(c.n)}/ has no *.test.ts`);
	else if (!code.every((s) => own.some(([, text]) => appearsIn(s.code, text)))) {
		out.push(`${at}: the snippet differs from the code in testdata/proof/${caseDir(c.n)}/`);
	}
	return out;
}

/** Too few cases show a pattern, too many tire. */
export function sizeProblems(cases: number, drill: boolean): string[] {
	const low = drill ? 4 : 8;
	return cases >= low && cases <= 12 ? [] : [`${cases} cases, want ${low} to 12`];
}

/**
 * The drill shows a case alone and under another number, so no text may point
 * at a case by number. Code is left out: a switch has `case 404:` in it.
 */
export function referenceProblems(cases: readonly triage.Case[], key: readonly triage.KeyEntry[]): string[] {
	const reference = (text: string): string | undefined => /\bcases?\s+\d+/i.exec(text.replace(/`[^`]*`/g, ""))?.[0].replace(/\s+/g, " ");
	const texts = [
		...cases.map((c) => [`TRIAGE.md, case ${c.n}`, [c.title, ...c.context].join("\n")] as const),
		...key.map((k) => [`KEY.md, case ${k.n}`, k.text] as const),
	];
	return texts.flatMap(([at, text]) => {
		const found = reference(text);
		return found === undefined ? [] : [`${at}: refers to "${found}", but the drill shows every case alone`];
	});
}

/** A review needs two problems, and a fine entry that can be a false alarm. */
export function mixProblems(key: readonly { kind: string }[]): string[] {
	const count = (kind: string): number => key.filter((e) => e.kind === kind).length;
	const out: string[] = [];
	if (count("problem") < 2) out.push(`KEY.md plants ${count("problem")} problems, want at least 2`);
	if (count("fine") < 1) out.push("KEY.md has no fine entry, want at least 1");
	return out;
}

/** The solved FIRST.md has to take the moves the key calls the reference. */
export function orderProblems(solved: readonly first.Move[], order: readonly string[]): string[] {
	const taken = solved.map((m) => m.check).filter((c) => c !== "");
	return taken.join() === order.join()
		? []
		: [`the moves in solutions/ are "${taken.join(", ")}", KEY.md's order is "${order.join(", ")}"`];
}

async function triageFindings(t: Target, doc: string, keyText: string): Promise<Findings> {
	const cases = triage.parseCases(doc);
	const key = triage.parseKey(keyText);
	const problems: string[] = [];
	problems.push(...sizeProblems(cases.length, t.drill));
	const expected = cases.map((_, i) => i + 1).join(",");
	if (cases.map((c) => c.n).join(",") !== expected) problems.push("the cases in TRIAGE.md are not numbered 1, 2, 3, ...");
	if (key.map((k) => k.n).join(",") !== expected)
		problems.push(`KEY.md has verdicts for cases ${key.map((k) => k.n).join(", ")}, TRIAGE.md has ${cases.length} cases`);
	const fine = key.filter((k) => k.verdict === "fine").length;
	if (key.length > 0 && (fine / key.length < 0.25 || fine / key.length > 0.45))
		problems.push(`${fine} of ${key.length} cases are fine, want 25% to 45%`);
	for (const k of key) {
		if (k.cue === "") problems.push(`KEY.md, case ${k.n}: no cue`);
		problems.push(...explanationProblems(`KEY.md, case ${k.n}`, k.text));
	}

	problems.push(...referenceProblems(cases, key));

	const proof = join(t.home, "testdata", "proof");
	const sources = await readTree(proof);
	for (const c of cases) problems.push(...caseProblems(c, sources));
	const dirs = new Set([...sources.keys()].map((f) => f.split("/")[0]!));
	const wanted = new Set(cases.map((c) => caseDir(c.n)));
	for (const d of dirs.difference(wanted)) problems.push(`testdata/proof/${d} belongs to no case`);
	const proven = cases.some((c) => c.snippets.some((s) => s.lang !== TEXT_LANG));
	if (proven || sources.size > 0) problems.push(...(await runProblems(proof, "testdata/proof")));
	return { problems, cues: key.map((k) => k.cue) };
}

async function rendered(home: string): Promise<{ change: string; after: Map<string, string> }> {
	const before = await readTree(join(home, "testdata", "before"));
	const after = await readTree(join(home, "testdata", "after"));
	return { change: renderChange(before, after), after };
}

async function reviewFindings(t: Target, doc: string, keyText: string): Promise<Findings> {
	const key = review.parseKey(keyText);
	const problems: string[] = [];
	const { change, after } = await rendered(t.home);
	if (change === "") problems.push("testdata/before and testdata/after do not differ");
	for (const [where, dir] of [
		["exercises", t.dir],
		["solutions", t.home],
	] as const) {
		const have = await readOptional(join(dir, "change.diff"));
		if (have === undefined) problems.push(`no change.diff in ${where}/; run: node runner/main.ts render ${t.name}`);
		else if (lines(have).join("\n") !== lines(change).join("\n")) {
			problems.push(`change.diff in ${where}/ is out of date; run: node runner/main.ts render ${t.name}`);
		}
	}
	const headings = parts(doc).parts.map((p) => p.heading);
	if (headings.slice(-3).join("\n") !== [review.COMMENTS, NEXT_TIME, SUBMIT].join("\n")) {
		problems.push(`REVIEW.md must end with the headings "${review.COMMENTS}", "${NEXT_TIME}" and "${SUBMIT}"`);
	}
	const length = new Map([...after].map(([file, text]) => [file, lines(text).length]));
	const places = [...review.misplaced(key, length, review.changedFiles(change)), ...review.clashes(key)];
	problems.push(...mixProblems(key), ...places.map((p) => `KEY.md: ${p}`));
	for (const e of key) {
		const at = `KEY.md, ${e.file}:${e.from}`;
		if (e.cue === "" && e.kind !== "style") problems.push(`${at}: no cue`);
		problems.push(...explanationProblems(at, e.text));
	}
	problems.push(...(await runProblems(join(t.home, "testdata", "after"), "testdata/after")));
	problems.push(...(await runProblems(join(t.home, "testdata", "proof"), "testdata/proof")));
	return { problems, cues: key.map((e) => e.cue).filter((c) => c !== "") };
}

async function firstFindings(t: Target, doc: string, keyText: string): Promise<Findings> {
	const f = first.parseFirst(doc);
	const key = first.parseKey(keyText);
	const problems: string[] = [];
	const checks = [...f.checks.keys()].join(", ");
	const causes = [...f.causes.keys()].join(", ");
	if (checks !== "a, b, c, d, e") problems.push(`Checks: lists ${checks || "nothing"}, want a. to e.`);
	if (causes !== "1, 2, 3, 4" && causes !== "1, 2, 3, 4, 5") problems.push(`Causes: lists ${causes || "nothing"}, want 1. to 4. or 5.`);
	if ([...key.checks.keys()].sort().join(", ") !== checks) problems.push("KEY.md and FIRST.md have different checks");
	if ([...key.causes.keys()].sort().join(", ") !== causes) problems.push("KEY.md and FIRST.md have different causes");
	for (const [c, k] of key.checks) {
		if (k.cost === "") problems.push(`KEY.md, check ${c}: no cost`);
		problems.push(...explanationProblems(`KEY.md, check ${c}`, k.text));
	}
	for (const [c, k] of key.causes) problems.push(...explanationProblems(`KEY.md, cause ${c}`, k.text));
	const right = [...key.causes.values()].filter((c) => c.right).length;
	if (right !== 1) problems.push(`KEY.md has ${right} right causes, want 1`);
	const { moves, cue, text } = key.order;
	if (moves.length === 0 || moves.length > first.MOVES_MAX || moves.some((m) => !key.checks.has(m))) {
		problems.push(`KEY.md, order: moves is "${moves.join(", ")}", want 1 to ${first.MOVES_MAX} check letters`);
	}
	const solution = await readOptional(join(t.home, "FIRST.md"));
	if (solution !== undefined) problems.push(...orderProblems(first.parseFirst(solution).moves, moves));
	if (cue === "") problems.push("KEY.md, order: no cue");
	problems.push(...explanationProblems("KEY.md, order", text));
	const wanted = [...Array.from({ length: first.MOVES_MAX }, (_, i) => `Move ${i + 1}`), first.CAUSE, NEXT_TIME];
	const headings = parts(doc).parts.map((p) => p.heading);
	if (headings.slice(-wanted.length).join() !== wanted.join()) problems.push(`FIRST.md must end with the headings ${wanted.join(", ")}`);
	// The spec asks for no proof here, but one that is there has to hold.
	const proof = join(t.home, "testdata", "proof");
	if ((await filesUnder(proof)).length > 0) problems.push(...(await runProblems(proof, "testdata/proof")));
	return { problems, cues: cue === "" ? [] : [cue] };
}

async function findings(t: Target): Promise<Findings> {
	const doc = await readOptional(join(t.dir, t.file));
	const key = await readOptional(join(t.home, "KEY.md"));
	if (doc === undefined || key === undefined) return { problems: [doc === undefined ? `no ${t.file}` : "no KEY.md"], cues: [] };
	const problems: string[] = [];
	const answer = firstAnswer(doc, t.file);
	if (answer !== undefined) problems.push(`${t.file} is not blank: "${answer.trim()}"`);
	if (!t.drill) {
		const solution = await readOptional(join(t.home, t.file));
		if (solution === undefined) problems.push(`no ${t.file} in solutions/`);
		else if (withoutAnswers(doc, t.file).join("\n") !== withoutAnswers(solution, t.file).join("\n")) {
			problems.push(`${t.file} in exercises/ and solutions/ differ in more than the answers`);
		}
	}
	const unread = unreadableKey(key, t.file);
	problems.push(...unreadableDoc(doc, t.file, t.drill), ...unread);
	const find = { "TRIAGE.md": triageFindings, "REVIEW.md": reviewFindings, "FIRST.md": firstFindings }[t.file];
	try {
		const found = await find(t, doc, key);
		return { problems: [...problems, ...found.problems], cues: found.cues };
	} catch (err) {
		// parseKey throws at the first place of a KEY.md that it cannot read. That is
		// a finding, not a crash, and the list above has it with its line.
		if (!(err instanceof Error) || !err.message.startsWith("KEY.md")) throw err;
		return { problems: unread.length > 0 ? problems : [...problems, err.message], cues: [] };
	}
}

async function targets(names: string[]): Promise<Target[]> {
	const out: Target[] = [];
	for (const name of names) {
		const dir = join(ROOT, "exercises", ...name.split("/"));
		const file = await documentOf(dir);
		if (file !== undefined) out.push({ name, dir, home: solutionOf(dir), file, drill: false });
	}
	for (const dir of await drillDirs()) out.push({ name: `drills/${nameOf(dir)}`, dir, home: dir, file: "TRIAGE.md", drill: true });
	return out;
}

async function inTurn<T, R>(all: readonly T[], work: (one: T) => Promise<R>): Promise<R[]> {
	const out: R[] = [];
	for (const one of all) out.push(await work(one));
	return out;
}

/** Checks every document exercise and drill, or those in one chapter or path, then without the cue table's coverage. */
export async function verifyJudgement(only?: string): Promise<boolean> {
	const existing = (await exercises("exercises")).map(nameOf);
	const within = (name: string): boolean => only === undefined || name === only || name.startsWith(`${only}/`) || name === `drills/${only}`;
	const found = (await targets(existing)).filter((t) => within(t.name));
	const table = await readOptional(join(REPO, "guides", "instincts.md"));
	const pack = currentPack();
	if (pack !== undefined && found.length === 0) {
		console.log(`The pack ${pack.name} has no triage, review or first-move exercise.`);
		return true;
	}
	if (only !== undefined && found.length === 0) throw new Error(`no triage, review or first-move exercise and no drill in ${only}`);
	if (found.length === 0 && table === undefined) {
		console.log(styleText("green", "verify judgement: there are no judgement exercises or drills yet."));
		return true;
	}

	const rows = parseInstincts(table ?? "");
	const known = new Set(rows.map((r) => r.id));
	const used = new Map<string, Set<string>>();
	let bad = 0;
	const complain = (name: string, problems: string[]): void => {
		if (problems.length > 0) bad++;
		for (const p of problems) console.log(styleText("red", `✗ ${name}: ${p}`));
	};
	const judged = await sayIfSlow(() => inTurn(found, async (t) => ({ t, ...(await findings(t)) })), STILL_MANY);
	for (const { t, problems, cues } of judged) {
		const unknown = new Set(cues.filter((c) => c !== "" && !known.has(c)));
		complain(t.name, [...problems, ...[...unknown].map((c) => `KEY.md uses the cue ${c}, which is not in guides/instincts.md`)]);
		if (!t.drill) for (const c of cues) used.getOrInsertComputed(c, () => new Set()).add(t.name);
	}
	if (only === undefined && pack === undefined) {
		if (table === undefined) complain("guides/instincts.md", ["does not exist"]);
		else if (rows.length === 0) complain("guides/instincts.md", ["has no cue table"]);
		else complain("guides/instincts.md", coverageProblems(rows, existing, used));
	}
	const drills = found.filter((t) => t.drill).length;
	const what = `${found.length - drills} exercises, ${drills} drills${only === undefined ? ` and ${rows.length} cues` : ""}`;
	console.log(
		bad === 0
			? styleText("green", `verify judgement: ${what} pass.`)
			: styleText("red", `verify judgement: problems in ${bad} place${bad === 1 ? "" : "s"} (${what} checked).`),
	);
	return bad === 0;
}

/** Writes change.diff of a review exercise from its before and after trees, in exercises/ and solutions/. */
export async function render(dir: string): Promise<string> {
	const { change, after } = await rendered(solutionOf(dir));
	if (after.size === 0) throw new Error(`${nameOf(dir)} has no solutions/${nameOf(dir)}/testdata/after to render`);
	if (change === "") throw new Error(`${nameOf(dir)}: testdata/before and testdata/after do not differ`);
	for (const d of [dir, solutionOf(dir)]) await writeFile(join(d, "change.diff"), change);
	return `Wrote change.diff in exercises/${nameOf(dir)} and solutions/${nameOf(dir)}.`;
}
