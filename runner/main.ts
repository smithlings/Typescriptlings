import { watch as watchFiles } from "node:fs";
import { join, relative } from "node:path";
import { styleText } from "node:util";
import { check, checkAll, exercises, isDone, MARKER, nameOf, type Result, ROOT } from "./check.ts";
import { hint, hintLine } from "./hints.ts";
import { indent, SUBMIT, sections } from "./text.ts";
import { modes, verifyContent } from "./verify.ts";

const usage = `usage: npm run <command>   (or: node runner/main.ts <command>)

  watch                 work through exercises in order, re-checking on save
  list                  show progress for every exercise
  run <name>            check one exercise, e.g. npm run run -- 03_loops/02_entries
  hint <name>           show one more hint for an exercise each time you ask

  verify                check every exercise once
  verify solutions      check that every solution passes, PREDICT/CHOOSE included
  verify shipped        check that every exercise fails on its idea and has its marker
  verify hints          every exercise has 2 to 4 hints in solutions/<name>/HINTS.md
  verify done           "Done when:" names everything the tests import
  verify headers        each solution's header matches its exercise's
  verify compare        both designs of every judging exercise pass their tests
`;

async function report(r: Result): Promise<void> {
	const name = nameOf(r.dir);
	const stage = r.stages > 1 ? ` (stage ${r.stage} of ${r.stages})` : "";
	if (r.failed === "predict") {
		console.log(styleText("yellow", `? ${name}: predict before you run.\n`));
		console.log(r.output);
	} else if (r.failed === "types") {
		console.log(styleText("red", `✗ ${name}${stage} does not type-check:\n`));
		console.log(r.output);
	} else if (r.failed === "tests") {
		console.log(styleText("red", `✗ ${name}${stage} type-checks, but a test failed:\n`));
		console.log(r.output);
	} else if (r.failed === "choose") {
		console.log(styleText("yellow", `? ${name}: your tests pass; now choose.\n`));
	} else if (r.pending) {
		console.log(styleText("green", `✓ ${styleText("bold", name)} type-checks and passes its tests.`));
		console.log(styleText("yellow", `  Delete the "${MARKER}" line to move on.`));
	} else {
		console.log(styleText("green", `✓ ${styleText("bold", name)}`));
	}
	if (r.prediction !== undefined && r.failed !== "predict") {
		console.log("\nWhat you predicted (kept from your first answers):");
		for (const q of sections(r.prediction).filter((q) => q.question !== SUBMIT)) console.log(`  ${q.question}\n${indent(q.answer)}`);
	}
	for (const n of r.notes) console.log(`\n${n}`);
	if (r.failed === "types" || r.failed === "tests") {
		const line = await hintLine(name);
		if (line !== "") console.log(styleText("dim", `\n${line}`));
	}
}

const statusOf = (r: Result): string => {
	if (isDone(r)) return styleText("green", "done   ");
	if (r.failed === "predict") return styleText("yellow", "predict");
	if (r.failed === "choose") return styleText("yellow", "choose ");
	if (r.stages > 1) return styleText("yellow", `stage ${r.stage}/${r.stages}`.padEnd(7));
	return styleText("yellow", "todo   ");
};

async function watch(): Promise<void> {
	const dirs = await exercises("exercises");
	let current = 0;
	let running = false;
	let again = false;

	const tick = async (): Promise<void> => {
		if (running) {
			again = true;
			return;
		}
		running = true;
		let result: Result | undefined;
		while (current < dirs.length) {
			result = await check(dirs[current]!, { record: true });
			if (!isDone(result)) break;
			current++;
		}
		console.clear();
		if (current === dirs.length) {
			console.log(styleText(["green", "bold"], `All ${dirs.length} exercises done.`));
			process.exit(0);
		}
		console.log(styleText("dim", `${current}/${dirs.length} done. Edit ${relative(ROOT, dirs[current]!)}/\n`));
		await report(result!);
		console.log(styleText("dim", "\nWatching for changes. Ctrl+C to quit."));
		running = false;
		if (again) {
			again = false;
			await tick();
		}
	};

	await tick();
	let timer: NodeJS.Timeout | undefined;
	watchFiles(join(ROOT, "exercises"), { recursive: true }, () => {
		clearTimeout(timer);
		timer = setTimeout(() => void tick(), 150);
	});
}

async function list(): Promise<void> {
	const results = await checkAll(await exercises("exercises"), { record: true });
	for (const r of results) console.log(`${statusOf(r)}  ${nameOf(r.dir)}`);
	console.log(`\n${results.filter(isDone).length}/${results.length} done`);
}

/** Exercises must be done; solutions must pass every gate and carry no marker. */
async function verify(tree: "exercises" | "solutions"): Promise<boolean> {
	const results = await checkAll(await exercises(tree), { record: tree === "exercises" });
	const bad = results.filter((r) => !isDone(r));
	for (const r of bad) await report(r);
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
 */
async function verifyShipped(): Promise<boolean> {
	const results = await checkAll(await exercises("exercises"), { assumeAnswered: true });
	let ok = true;
	for (const r of results) {
		const problems = [r.failed === undefined && "passes as shipped", !r.pending && "has no marker"].filter(Boolean);
		if (problems.length > 0) {
			ok = false;
			console.log(styleText("red", `✗ ${nameOf(r.dir)}: ${problems.join(", ")}`));
		} else {
			console.log(`${styleText("green", "✓")} ${nameOf(r.dir)} fails on ${r.failed}`);
		}
	}
	console.log(ok ? styleText("green", `All ${results.length} fail as shipped.`) : styleText("red", "Some exercises are broken."));
	return ok;
}

async function find(name: string | undefined, command: string): Promise<string> {
	if (name === undefined) throw new Error(`${command} needs an exercise name, such as 03_loops/02_entries`);
	const clean = name
		.replaceAll("\\", "/")
		.replace(/^exercises\//, "")
		.replace(/\/$/, "");
	const dir = (await exercises("exercises")).find((d) => nameOf(d) === clean);
	if (dir === undefined) throw new Error(`no exercise named ${name}`);
	return dir;
}

async function runOne(name: string | undefined): Promise<boolean> {
	const r = await check(await find(name, "run"), { record: true });
	await report(r);
	return isDone(r);
}

const [command, arg] = process.argv.slice(2);
let ok = false;
try {
	switch (command) {
		case "watch":
			await watch();
			ok = true;
			break;
		case "list":
			await list();
			ok = true;
			break;
		case "hint":
			console.log(await hint(nameOf(await find(arg, "hint"))));
			ok = true;
			break;
		case "verify":
			if (arg === undefined) ok = await verify("exercises");
			else if (arg === "solutions") ok = await verify("solutions");
			else if (arg === "shipped") ok = await verifyShipped();
			else if (modes.includes(arg)) ok = await verifyContent(arg);
			else {
				process.stderr.write(usage);
				process.exit(2);
			}
			break;
		case "run":
			ok = await runOne(arg);
			break;
		default:
			process.stderr.write(usage);
			process.exit(2);
	}
} catch (err) {
	console.error(styleText("red", err instanceof Error ? err.message : String(err)));
}
process.exitCode = ok ? 0 : 1;
