// The commands that know about packs: `extras`, `setup`, and names such as postgres/01.

import { dirname, join } from "node:path";
import { mkdir, own, writeFile } from "./files.ts";
import { isOn, onFile, type Pack, packDir, setupCommand, within } from "./pack.ts";
import { packs } from "./packs.ts";
import { Ambiguous } from "./paths.ts";
import { Advice, type Input, linesFrom, NoAnswer, Stopped, Walk } from "./walk.ts";

const NAMES = "npm run extras shows them";

/**
 * Splits postgres/01_meter_readings, also when the shell completed it to
 * extras/postgres/exercises/01_meter_readings/. Undefined when the name belongs to the core.
 */
export function packOf(part: string): { pack: Pack; rest: string } | undefined {
	const [first, ...rest] = part
		.replaceAll("\\", "/")
		.replace(/^\/+|\/+$/g, "")
		.replace(/^extras\//, "")
		.split("/");
	const pack = packs.find((p) => p.name === first);
	if (rest[0] === "exercises") rest.shift();
	return pack === undefined ? undefined : { pack, rest: rest.join("/") };
}

const offError = (p: Pack): Error => new Error(`the pack ${p.name} is off. To set it up: ${setupCommand(p.name)}`);

/**
 * Finds the exercise that part names, in the core or in a pack that is on, and
 * calls use while that pack is the current one. find looks among the current exercises.
 */
export async function onExercise<T>(part: string, find: (part: string) => Promise<string>, use: (dir: string) => Promise<T>): Promise<T> {
	const named = packOf(part);
	if (named !== undefined) {
		const { pack, rest } = named;
		if (!isOn(pack)) throw offError(pack);
		if (rest === "") throw new Error(`which exercise of the pack? npm run list -- ${pack.name} shows all names`);
		return within(pack, async () => use(await find(rest)));
	}
	let inCore: string;
	try {
		inCore = await find(part);
	} catch (err) {
		if (err instanceof Ambiguous) throw err; // the core has it, more than once
		for (const p of packs.filter(isOn)) {
			const found = await within(p, () => find(part)).catch(() => undefined);
			if (found !== undefined) return within(p, () => use(found));
		}
		throw err;
	}
	return use(inCore);
}

/** Runs use in the pack of that name, or in the core without a name. */
export async function inPack<T>(name: string | undefined, use: () => Promise<T>): Promise<T> {
	if (name === undefined) return use();
	const named = packOf(name);
	if (named === undefined || named.rest !== "")
		throw new Error(
			`no pack is called "${name}". ${NAMES}. An exercise of the course begins with npm run run, such as npm run run -- 05_arrays/01`,
		);
	if (!isOn(named.pack)) throw offError(named.pack);
	return within(named.pack, use);
}

/**
 * Runs a verify mode on the core, or on the pack that only names, which does not have
 * to be on. A mode that runs tests says that it was skipped when the pack cannot run:
 * every exercise would fail, and that would look like a result.
 */
export async function verifyIn(
	only: string | undefined,
	runsTests: boolean,
	mode: (only: string | undefined) => Promise<boolean>,
): Promise<boolean> {
	const named = only === undefined ? undefined : packOf(only);
	if (named === undefined) return mode(only);
	return within(named.pack, async () => {
		const why = runsTests ? await named.pack.missing() : undefined;
		if (why === undefined) return mode(named.rest === "" ? undefined : named.rest);
		console.log(`skipped, needs ${why}\nNothing was checked.`);
		return true;
	});
}

/** Shows the progress in each pack that is on, below that of the core. */
export async function listPacks(list: () => Promise<void>): Promise<void> {
	for (const p of packs.filter(isOn)) {
		console.log(`\nExtra pack ${p.name}\n`);
		await within(p, list);
	}
}

/** Asks, after the last exercise of the core, whether watch should go on with a pack that is on. */
export async function offerPacks(watch: () => Promise<void>, open: () => Input = () => linesFrom(process.stdin)): Promise<void> {
	for (const p of packs.filter(isOn)) {
		const input = open();
		const walk = new Walk(input, (text) => process.stdout.write(text), new AbortController().signal);
		try {
			await walk.yes(`\nThe extra pack ${p.name} is on. Go on with it?`);
		} catch (err) {
			if (err instanceof NoAnswer) walk.say(`To go on with it: npm run watch -- ${p.name}`);
			else if (!(err instanceof Stopped)) throw err;
			continue;
		} finally {
			input.close();
		}
		await within(p, watch);
	}
}

export async function listExtras(): Promise<void> {
	console.log("Extra packs. The course is complete without them. Most need something");
	console.log("installed, so each one is off until you set it up, and you can remove it again.");
	for (const p of packs) {
		const why = isOn(p) ? await p.missing() : undefined;
		console.log(`\n${p.name}: ${isOn(p) ? "on" : "off"}${why === undefined ? "" : `, but not ready: it needs ${why}`}`);
		console.log(`  Teaches:   ${p.teaches}`);
		console.log(`  Needs:     ${p.needs}`);
		console.log(`  Download:  ${p.download}`);
		if (isOn(p)) {
			console.log(`  Start:     npm run watch -- ${p.name}`);
			console.log(`  Remove it: ${setupCommand(p.name)} --remove`);
		} else console.log(`  Set it up: ${setupCommand(p.name)}`);
	}
}

const SETUP_USAGE = `usage: npm run setup -- <pack> [--remove]

Sets an extra pack up, or starts its server again. It shows each step with its
command and asks before it does anything. --remove undoes it, after one question.
npm run extras shows the packs.
`;

/** Walks through the setup of a pack, or through its removal. */
export async function setup(args: string[], stdin: NodeJS.ReadStream = process.stdin): Promise<void> {
	if (args.includes("--help") || args.includes("-h")) return void process.stdout.write(SETUP_USAGE);
	const remove = args.includes("--remove");
	const names = args.filter((a) => a !== "--remove");
	if (names.length !== 1) throw new Error(`setup needs the name of one pack. ${NAMES}`);
	const named = packOf(names[0]!);
	if (named === undefined || named.rest !== "") throw new Error(`no pack is called "${names[0]}". ${NAMES}`);
	if (stdin.isTTY !== true)
		throw new Error("setup asks before each step, and the answer cannot be read because the input is not a terminal. Nothing was done");

	const stop = new AbortController();
	const onSignal = (): void => stop.abort();
	for (const name of ["SIGINT", "SIGTERM"]) process.on(name, onSignal);
	const input = linesFrom(stdin);
	try {
		await walkThrough(named.pack, remove, new Walk(input, (text) => process.stdout.write(text), stop.signal));
	} finally {
		input.close();
		for (const name of ["SIGINT", "SIGTERM"]) process.off(name, onSignal);
	}
}

const messageOf = (err: unknown): string => (err instanceof Error ? err.message : String(err));

export async function walkThrough(p: Pack, remove: boolean, w: Walk): Promise<void> {
	const command = `${setupCommand(p.name)}${remove ? " --remove" : ""}`;
	try {
		if (remove) return await p.remove(w);
		w.say(`Setting up the extra pack ${p.name}\n`);
		w.say(
			p.opening ??
				"Nothing is done before you answer yes. You can stop with no or Ctrl+C and run this\nagain later. typescriptlings never uses sudo.",
		);
		for (const path of [onFile(p.name), join(packDir(p.name), "node_modules")]) own(path);
		await p.setup(w);
		await mkdir(dirname(onFile(p.name)), { recursive: true });
		await writeFile(onFile(p.name), `${new Date().toISOString().slice(0, 10)}\n`);
		w.say(`\nThe pack ${p.name} is on. Start with: npm run watch -- ${p.name}`);
	} catch (err) {
		if (err instanceof Stopped && remove) return w.say("\nStopped. Nothing was removed.");
		if (err instanceof Stopped) {
			if (!w.changed) return w.say(`\nStopped. Nothing was done. To begin again: ${command}`);
			w.say(`\nStopped. What earlier steps did stays. To go on later: ${command}`);
			return w.say(`To undo it: ${command} --remove`);
		}
		if (err instanceof NoAnswer) throw new Error("the answer cannot be read, so this step was not done");
		if (err instanceof Advice) throw err;
		if (remove) throw new Error(`${messageOf(err)}\nNot everything was removed. To try again: ${command}`, { cause: err });
		throw new Error(`${messageOf(err)}\nThe steps after it were not done. To try again: ${command}`, {
			cause: err,
		});
	}
}
