import { existsSync, type FSWatcher, watch as watchFiles } from "node:fs";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { setTimeout as pause } from "node:timers/promises";
import { styleText } from "node:util";
import {
	check,
	checkAll,
	exercises,
	exercisesIn,
	firstFailures,
	isDone,
	MARKER,
	nameOf,
	type Options,
	type Result,
	unfinished,
} from "./check.ts";
import { verifyPaths } from "./deadpaths.ts";
import { drill, type Terminal } from "./drill.ts";
import { inPack, listExtras, listPacks, offerPacks, onExercise, packOf, setup, verifyIn } from "./extras.ts";
import { hint, hintLine } from "./hints.ts";
import { blankProblems, render, verifyJudgement } from "./judgement.ts";
import { currentPack, label } from "./pack.ts";
import { BRIEF, documentOf, findName, inRepo, namedDir, programDir, ROOT, readOptional, STATE, solutionOf } from "./paths.ts";
import { verifySound } from "./sound.ts";
import { notReady, progress, sayIfSlow, wantsHelp } from "./start.ts";
import { readState, writeState } from "./state.ts";
import { indent, SUBMIT, sections } from "./text.ts";
import { modes, verifyContent } from "./verify.ts";
import { verifyWrong } from "./wrong.ts";

const usage = `usage: npm run <command>   (or: node runner/main.ts <command>)

  watch                      work through the exercises in order. Checks again when you save
  list                       show what is done and what is open. Tests only the exercises
                             without the line "I AM NOT DONE", because the others are not done
  run -- <name>              check one exercise, such as npm run run -- 03_loops/02_entries
  run -- <name> --all        the same, with every failed test in full
  hint -- <name>             show one more hint each time you ask
  drill                      five short cases from the chapters that you have finished

  extras                     show the extra packs: what each teaches, needs and downloads
  setup -- <pack>            walk through the setup of a pack, and ask before each step
  setup -- <pack> --remove   undo what setup made
  watch -- <pack>            work through a pack. list -- <pack> shows its exercises

  help                       show this text
  help -- authors            show the commands for people who change the exercises

  A part of a name is enough when only one exercise has it. Ctrl+C stops every command.
`;

const authorUsage = `usage: node runner/main.ts <command>   (guides/writing-exercises.md explains them)

  render <name>         write change.diff of a review exercise from its before and after code

  verify                check every exercise once
  verify solutions      check that every solution passes, PREDICT/CHOOSE included
  verify shipped        check that every exercise fails on its idea and has its marker
  verify hints          every exercise has 2 to 4 hints in solutions/<name>/HINTS.md
  verify done           "Done when:" names everything the tests import
  verify headers        each solution's header matches its exercise's
  verify compare        both designs of every judging exercise pass their tests
  verify stages         staged exercises have instructions, and each reference passes its stage
  verify judgement      triage, review and first-move exercises, and drills, are proven
  verify wrong          the tests reject every wrong solution in solutions/<name>/wrong/
  verify sound          the tests accept every sound design in solutions/<name>/testdata/sound/
  verify paths          every exercise named in a guide, README, header, hint, answer or key exists

  Each verify mode also takes a chapter, a name or a pack, such as verify solutions 03_loops.
`;

async function report(r: Result, all = false): Promise<void> {
	const name = label(nameOf(r.dir));
	/** The learner makes the program in a folder of their own, and nobody checks its types. */
	const own = (await readOptional(join(r.dir, BRIEF))) !== undefined;
	const stage = r.stages > 1 ? ` (stage ${r.stage} of ${r.stages})` : "";
	if (r.failed === "predict") {
		console.log(styleText("yellow", `? ${name}: predict before you run.\n`));
		console.log(r.output);
	} else if (r.failed === "missing") {
		console.log(styleText("yellow", `NOT RUN  ${name}\n`));
		console.log(`This says nothing about your code: no test has run. The exercise needs\n${r.output}`);
	} else if (r.failed === "types") {
		console.log(styleText("red", `✗ ${name}${stage} does not type-check:\n`));
		if (r.stageNote) console.log(`${r.stageNote}\n`);
		console.log(r.output);
	} else if (r.failed === "tests") {
		console.log(styleText("red", own ? `✗ ${name}: a test failed:\n` : `✗ ${name}${stage} type-checks, but a test failed:\n`));
		if (r.stageNote) console.log(`${r.stageNote}\n`);
		console.log(all ? r.output : firstFailures(r.output, `npm run run -- ${name} --all`));
	} else if (r.failed === "choose") {
		console.log(styleText("yellow", `? ${name}: your tests pass; now choose.\n`));
	} else if (r.failed === "judge") {
		console.log(styleText("yellow", `? ${name} is waiting for your answers.`));
	} else if (r.pending) {
		console.log(styleText("green", `✓ ${styleText("bold", name)} ${own ? "" : "type-checks and "}passes its tests.`));
		console.log(styleText("yellow", `  Delete the "${MARKER}" line to move on.`));
	} else {
		console.log(styleText("green", `✓ ${styleText("bold", name)}`));
	}
	if (r.prediction !== undefined && r.failed !== "predict") {
		// Only after the pass.
		const passed = r.failed === undefined;
		const answers = passed ? sections((await readOptional(join(solutionOf(r.dir), "PREDICT.md"))) ?? "") : [];
		console.log("\nWhat you predicted (kept from your first answers):");
		for (const q of sections(r.prediction).filter((q) => q.question !== SUBMIT)) {
			const answer = answers.find((a) => a.question === q.question)?.answer ?? "";
			console.log(`\n  ${q.question}`);
			console.log(answer === "" ? indent(q.answer) : `  You predicted:\n${indent(q.answer)}\n  The answer:\n${indent(answer)}`);
		}
	}
	for (const n of r.notes) console.log(`\n${n}`);
	if (r.failed === "types" || r.failed === "tests" || (r.failed === "judge" && r.answered !== true)) {
		const line = await hintLine(nameOf(r.dir));
		if (line !== "") console.log(styleText("dim", `\n${line}`));
	}
}

const statusOf = (r: Result): string => {
	if (isDone(r)) return styleText("green", "done   ");
	if (r.failed === "predict") return styleText("yellow", "predict");
	if (r.failed === "missing") return styleText("yellow", "not run");
	if (r.failed === "choose") return styleText("yellow", "choose ");
	if (r.failed === "judge") return styleText("yellow", "judge  ");
	if (r.stages > 1) return styleText("yellow", `stage ${r.stage}/${r.stages}`.padEnd(7));
	return styleText("yellow", "todo   ");
};

/** press waits for Enter, or returns at once when nobody can press it. */
function enterKey(): { press: () => Promise<void>; close: () => void } {
	let ended = false;
	let pressed: (() => void) | undefined;
	// Reading all along drops an Enter typed while no report is waiting.
	const onData = (): void => pressed?.();
	const onEnd = (): void => {
		ended = true;
		pressed?.();
	};
	process.stdin.on("data", onData).on("end", onEnd).on("error", onEnd);
	return {
		async press() {
			if (ended) return;
			const { promise, resolve } = Promise.withResolvers<void>();
			pressed = resolve;
			await promise;
			pressed = undefined;
		},
		close: () => void process.stdin.off("data", onData).off("end", onEnd).off("error", onEnd).pause(),
	};
}

/** Whether a finished exercise has something to read: our answers next to the prediction, the cost of a stage, two designs, or the idea of a recall. */
const hasMore = (r: Result): boolean => r.prediction !== undefined || r.notes.length > 0;

/** Whether the runner keeps notes about what was on the screen. watch begins with them, see there. */
const keepsNotes = (): boolean => existsSync(join(STATE, "shown"));

/** Notes that the learner has the explanations of r on the screen. */
async function markShown(r: Result): Promise<void> {
	if (r.failed === undefined && hasMore(r)) await writeState("", "shown", nameOf(r.dir));
}

async function watch(): Promise<void> {
	const pack = currentPack();
	const enter = enterKey();
	const dirs = await exercises("exercises");
	let current = 0;
	/**
	 * What was done before there were notes. Asking about each of these would only be a nuisance, so
	 * they are noted together once all are known: Ctrl+C on the way must not leave half of the notes.
	 */
	let old: Result[] | undefined = keepsNotes() ? undefined : [];
	let looking = true;
	let running = false;
	let again = false;
	let round = 0;
	let timer: NodeJS.Timeout | undefined;
	const soon = (): void => {
		clearTimeout(timer);
		timer = setTimeout(() => void tick(), 150);
	};
	const follow = followProgram(soon);
	const { promise: finished, resolve: finish } = Promise.withResolvers<void>();

	const tick = async (): Promise<void> => {
		if (running) {
			again = true;
			return;
		}
		running = true;
		round++;
		let result: Result | undefined;
		const line = progress(dirs.length, "Looking for the first exercise that is not done:");
		while (current < dirs.length) {
			if (looking) line.at(current + 1);
			// Before the check, so that a save during it is not lost.
			await follow(dirs[current]!);
			result = await sayIfSlow(() => check(dirs[current]!, { record: true, documents: "lock" }));
			line.end();
			if (!isDone(result)) break;
			old?.push(result);
			// Someone who repairs the code and deletes the marker in one save has not seen the report of the pass.
			const unread = old === undefined && hasMore(result) && (await readState("shown", nameOf(result.dir))) === undefined;
			if (result.justFinished === true || unread) {
				console.clear();
				await report(result);
				if (old === undefined) await markShown(result);
				console.log(styleText("dim", "\nPress Enter for the next exercise, or Ctrl+C to quit."));
				await enter.press();
			}
			current++;
		}
		looking = false;
		if (old !== undefined) {
			for (const r of old) await markShown(r);
			await mkdir(join(STATE, "shown"), { recursive: true });
			old = undefined;
		}
		console.clear();
		if (current === dirs.length) {
			console.log(
				styleText(["green", "bold"], pack === undefined ? `All ${dirs.length} exercises done.` : `Every exercise of ${pack.name} is done.`),
			);
			finish(); // running stays true, so no save starts another check
			return;
		}
		console.log(styleText("dim", `Exercise ${current + 1} of ${dirs.length}. Edit ${inRepo(dirs[current]!)}/\n`));
		await report(result!);
		await markShown(result!);
		if (result!.failed === "missing") void whenReady(round);
		console.log(styleText("dim", "\nWatching for changes. Ctrl+C to quit."));
		running = false;
		if (again) {
			again = false;
			await tick();
		}
	};

	/** Checks again once the service of the pack answers, unless a save has led to another check before. */
	const whenReady = async (seen: number): Promise<void> => {
		while (seen === round && (await pack?.missing()) !== undefined) await pause(1000);
		if (seen === round) soon();
	};

	const watcher = watchFiles(join(ROOT, "exercises"), { recursive: true }, soon);
	await tick();
	await finished;
	clearTimeout(timer);
	watcher.close();
	await follow(undefined);
	enter.close();
}

/** Returns a function that also watches the learner's own program, if WHERE of that exercise names one, until it gets another exercise or none. */
function followProgram(changed: () => void): (dir: string | undefined) => Promise<void> {
	let folder: string | undefined;
	let whole = false;
	let watcher: FSWatcher | undefined;
	return async (dir) => {
		const now = dir === undefined ? undefined : await namedDir(dir);
		const ready = dir !== undefined && (await programDir(dir)) !== undefined;
		if (now === folder && ready === whole) return;
		watcher?.close();
		folder = now;
		whole = ready;
		if (now === undefined) return;
		// Until npm init has run there, this may be any folder, so only package.json counts.
		if (!ready) watcher = watchFiles(now, (_, file) => file === "package.json" && changed());
		// git and npm write many files there that are not the program.
		else
			watcher = watchFiles(now, { recursive: true }, (_, file) => {
				if (file === null || !/^(\.git|node_modules)([\\/]|$)/.test(file)) changed();
			});
		// The folder may be deleted or renamed. A later save of WHERE starts again.
		watcher.on("error", () => {
			watcher?.close();
			folder = undefined;
		});
	};
}

/** checkAll, and what to do after Ctrl+C: print what is known, and then call end, which says so and ends the program. */
async function checkUntilStopped(dirs: string[], opts: Options): Promise<{ results: Result[]; end: () => void }> {
	const stop = new AbortController();
	const onSignal = (): void => stop.abort();
	process.once("SIGINT", onSignal);
	const results = await checkAll(dirs, opts, stop.signal);
	process.off("SIGINT", onSignal);
	const end = (): void => {
		if (!stop.signal.aborted) return;
		const done = opts.assumeAnswered ? "" : `, and ${results.filter(isDone).length} of those are done`;
		console.log(`\nStopped. ${results.length} of ${dirs.length} exercises were checked${done}.`);
		process.exit(130); // what a shell expects after Ctrl+C
	};
	return { results, end };
}

/** Tests only the exercises without the marker, because the others cannot be done. */
async function list(): Promise<void> {
	const dirs = await exercises("exercises");
	const open = new Map<string, Result>();
	for (const dir of dirs) {
		const r = await unfinished(dir);
		if (r !== undefined) open.set(dir, r);
	}
	const rest = dirs.filter((d) => !open.has(d));
	const documents = (await Promise.all(rest.map(documentOf))).filter((d) => d !== undefined).length;
	const toTest = rest.length - documents;
	// Four run at once, so fewer than this are ready in a moment.
	if (toTest > 4) console.error(`Testing the ${toTest} exercises without the line "${MARKER}". This can take some minutes.`);
	const { results: checked, end } = await checkUntilStopped(rest, { record: true, documents: "saved" });
	const known = new Map([...open, ...checked.map((r) => [r.dir, r] as const)]);
	const results = dirs.flatMap((d) => known.get(d) ?? []);
	for (const r of results) {
		const note = r.failed === "missing" ? `${currentPack()!.name} is not ready` : r.progress;
		console.log(`${statusOf(r)}  ${label(nameOf(r.dir))}${note === undefined ? "" : ` (${note})`}`);
	}
	end();
	console.log(`\n${results.filter(isDone).length}/${results.length} done`);
}

/** Exercises must be done; solutions must pass every gate and carry no marker. */
async function verify(tree: "exercises" | "solutions", only?: string): Promise<boolean> {
	const { results, end } = await checkUntilStopped(
		await exercisesIn(tree, only),
		tree === "exercises" ? { record: true, documents: "saved" } : {},
	);
	const bad = results.filter((r) => !isDone(r));
	for (const r of bad) await report(r);
	end();
	console.log(
		bad.length === 0
			? styleText("green", `All ${results.length} in ${tree}/ pass.`)
			: styleText("red", `${bad.length} of ${results.length} in ${tree}/ are not done.`),
	);
	return bad.length === 0;
}

/**
 * Every shipped exercise must fail on its idea and still carry its marker.
 * PREDICT.md and CHOOSE.md count as answered, so an unanswered PREDICT.md
 * alone does not make an exercise pass this check: its tests must fail too.
 * A document exercise has no tests; it must be blank instead.
 */
async function verifyShipped(only?: string): Promise<boolean> {
	const all = await exercisesIn("exercises", only);
	const documents = await Promise.all(all.map(documentOf));
	const { results, end } = await checkUntilStopped(
		all.filter((_, i) => documents[i] === undefined),
		{ assumeAnswered: true },
	);
	end();
	let ok = true;
	for (const dir of all.filter((_, i) => documents[i] !== undefined)) {
		const problems = await blankProblems(dir);
		if (problems.length > 0) ok = false;
		console.log(
			problems.length > 0
				? styleText("red", `✗ ${nameOf(dir)}: ${problems.join(", ")}`)
				: `${styleText("green", "✓")} ${nameOf(dir)} is blank`,
		);
	}
	for (const r of results) {
		const notRun = r.failed === "missing" && `was not run, it needs ${r.output}`;
		const problems = [r.failed === undefined && "passes as shipped", notRun, !r.pending && "has no marker"].filter(Boolean);
		if (problems.length > 0) {
			ok = false;
			console.log(styleText("red", `✗ ${nameOf(r.dir)}: ${problems.join(", ")}`));
		} else {
			console.log(`${styleText("green", "✓")} ${nameOf(r.dir)} fails on ${r.failed}`);
		}
	}
	console.log(
		ok
			? styleText(
					"green",
					`All ${results.length} fail as shipped${all.length > results.length ? `, and ${all.length - results.length} are blank` : ""}.`,
				)
			: styleText("red", "Some exercises are broken."),
	);
	return ok;
}

const cleanName = (name: string): string =>
	name
		.replaceAll("\\", "/")
		.replace(/^exercises\//, "")
		.replace(/\/$/, "");

async function find(name: string): Promise<string> {
	const dirs = await exercises("exercises");
	const found = findName(name, dirs.map(nameOf));
	return dirs.find((d) => nameOf(d) === found)!;
}

async function on<T>(name: string | undefined, command: string, use: (dir: string) => Promise<T>): Promise<T> {
	if (name === undefined) throw new Error(`${command} needs an exercise name, such as 03_loops/02_entries`);
	return onExercise(name, find, use);
}

async function runOne(dir: string, all: boolean): Promise<boolean> {
	const r = await sayIfSlow(() => check(dir, { record: true, documents: "lock" }));
	await report(r, all);
	if (keepsNotes()) await markShown(r);
	return isDone(r);
}

/** The verify modes that only read files, and those that run tests. */
const readOnly = ["hints", "done", "headers"];
const verifyModes: Record<string, (only?: string) => Promise<boolean>> = {
	solutions: (only) => verify("solutions", only),
	shipped: verifyShipped,
	judgement: verifyJudgement,
	wrong: verifyWrong,
	sound: verifySound,
	...Object.fromEntries(modes.filter((m) => !readOnly.includes(m)).map((m) => [m, (only?: string) => verifyContent(m, only)])),
};

/** stdin and stdout as the drill's terminal; with a pipe the answers are printed, or the output would not show them. */
async function onTerminal(use: (t: Terminal) => Promise<void>): Promise<void> {
	const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY === true });
	const typed = rl[Symbol.asyncIterator]();
	// A pipe can end while lines still wait to be read, and a closed readline refuses to prompt.
	let closed = false;
	rl.on("close", () => {
		closed = true;
	});
	try {
		await use({
			async ask(prompt) {
				if (closed) process.stdout.write(prompt);
				else {
					rl.setPrompt(prompt);
					rl.prompt();
				}
				const next = await typed.next();
				if (next.done === true) return undefined;
				if (process.stdin.isTTY !== true) console.log(next.value);
				return next.value;
			},
			print: (text) => console.log(text),
		});
	} finally {
		rl.close();
	}
}

const complain = (message: string): void => console.error(styleText("red", message, { stream: process.stderr }));

/** Ends the program because there is no such command. */
function refuse(command: string): never {
	complain(`there is no command "${command}". This shows all of them: npm run help`);
	process.exit(2);
}

// npm takes the two dashes away, and node does not.
const args = process.argv.slice(2).filter((a) => a !== "--");
const [command, arg, arg2] = args;
if (wantsHelp(args)) {
	console.log((command === "help" && arg === "authors" ? authorUsage : usage).trimEnd());
	process.exit(0);
}
const problem = notReady();
if (problem !== undefined) {
	complain(problem);
	process.exit(1);
}

let ok = false;
try {
	switch (command) {
		case "watch":
			await inPack(arg, watch);
			if (arg === undefined) await offerPacks(watch);
			process.exit(0);
			break;
		case "list":
			await inPack(arg, list);
			if (arg === undefined) await listPacks(list);
			ok = true;
			break;
		case "extras":
			await listExtras();
			ok = true;
			break;
		case "setup":
			await setup(args.slice(1));
			ok = true;
			break;
		case "hint":
			console.log(await on(arg, "hint", (dir) => hint(nameOf(dir))));
			ok = true;
			break;
		case "drill":
			await onTerminal(drill);
			ok = true;
			break;
		case "render":
			console.log(await on(arg, "render", render));
			ok = true;
			break;
		case "verify": {
			const only = arg2 === undefined ? undefined : cleanName(arg2);
			if (arg === undefined) ok = await verify("exercises");
			else if (packOf(arg) !== undefined) ok = await verifyIn(arg, true, (only) => verify("exercises", only));
			else if (arg === "paths") ok = await verifyIn(only, false, verifyPaths);
			else if (readOnly.includes(arg)) ok = await verifyIn(only, false, (only) => verifyContent(arg, only));
			else if (verifyModes[arg] !== undefined) ok = await verifyIn(only, true, verifyModes[arg]);
			else refuse(`verify ${arg}`);
			break;
		}
		case "run":
			ok = await on(arg, "run", (dir) => runOne(dir, arg2 === "--all"));
			break;
		default:
			refuse(command!);
	}
} catch (err) {
	complain(err instanceof Error ? err.message : String(err));
}
process.exitCode = ok ? 0 : 1;
