import { watch as watchFiles } from "node:fs";
import { join, relative } from "node:path";
import { styleText } from "node:util";
import { check, checkAll, exercises, isDone, MARKER, nameOf, type Result, ROOT } from "./check.ts";

const usage = `usage: npm run <command>

  watch                 work through exercises in order, re-checking on save
  list                  show progress for every exercise
  verify                check every exercise once
  verify solutions      check that every solution passes
  verify shipped        check that every exercise fails and has its marker
  run <name>            check one exercise, e.g. npm run run -- 03_loops/02_entries
`;

function report(r: Result): void {
	const name = styleText("bold", nameOf(r.dir));
	if (r.failed === "types") {
		console.log(styleText("red", `✗ ${nameOf(r.dir)} does not type-check:\n`));
		console.log(r.output);
	} else if (r.failed === "tests") {
		console.log(styleText("red", `✗ ${nameOf(r.dir)} type-checks, but a test failed:\n`));
		console.log(r.output);
	} else if (r.pending) {
		console.log(styleText("green", `✓ ${name} type-checks and passes its tests.`));
		console.log(styleText("yellow", `  Delete the "${MARKER}" line to move on.`));
	} else {
		console.log(styleText("green", `✓ ${name}`));
	}
}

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
			result = await check(dirs[current]!);
			if (!isDone(result)) break;
			current++;
		}
		console.clear();
		if (current === dirs.length) {
			console.log(styleText(["green", "bold"], `All ${dirs.length} exercises done.`));
			process.exit(0);
		}
		console.log(styleText("dim", `${current}/${dirs.length} done. Edit ${relative(ROOT, dirs[current]!)}/\n`));
		report(result!);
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
	const results = await checkAll(await exercises("exercises"));
	for (const r of results) {
		const status = isDone(r) ? styleText("green", "done") : styleText("yellow", "todo");
		console.log(`${status}  ${nameOf(r.dir)}`);
	}
	console.log(`\n${results.filter(isDone).length}/${results.length} done`);
}

/** Exercises must be done; solutions must pass and carry no marker. */
async function verify(tree: "exercises" | "solutions"): Promise<boolean> {
	const results = await checkAll(await exercises(tree));
	const bad = results.filter((r) => !isDone(r));
	for (const r of bad) report(r);
	console.log(
		bad.length === 0
			? styleText("green", `All ${results.length} in ${tree}/ pass.`)
			: styleText("red", `${bad.length} of ${results.length} in ${tree}/ are not done.`),
	);
	return bad.length === 0;
}

/** Every shipped exercise must fail and must still carry its marker. */
async function verifyShipped(): Promise<boolean> {
	const results = await checkAll(await exercises("exercises"));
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

async function runOne(name: string | undefined): Promise<boolean> {
	if (name === undefined) throw new Error("run needs an exercise name, such as 03_loops/02_entries");
	const dir = (await exercises("exercises")).find((d) => nameOf(d) === name.replace(/\/$/, ""));
	if (dir === undefined) throw new Error(`no exercise named ${name}`);
	const r = await check(dir);
	report(r);
	return isDone(r);
}

const [command, arg] = process.argv.slice(2);
let ok: boolean;
switch (command) {
	case "watch":
		await watch();
		ok = true;
		break;
	case "list":
		await list();
		ok = true;
		break;
	case "verify":
		if (arg === undefined) ok = await verify("exercises");
		else if (arg === "solutions") ok = await verify("solutions");
		else if (arg === "shipped") ok = await verifyShipped();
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
process.exitCode = ok ? 0 : 1;
