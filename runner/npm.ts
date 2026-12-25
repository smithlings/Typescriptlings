// What a pack needs from npm, and packs that need nothing else.
import { existsSync, readFileSync } from "node:fs";
import { readdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { command, line } from "./command.ts";
import { own, rm, rmdir } from "./files.ts";
import { isOn, onFile, type Pack, packDir, packState, setupCommand } from "./pack.ts";
import { inRepo } from "./paths.ts";
import { type Step, Stopped, type Walk } from "./walk.ts";

type Packages = Record<string, { version?: string }>;

function packagesIn(lock: string): Packages {
	try {
		return (JSON.parse(readFileSync(lock, "utf8")) as { packages: Packages }).packages;
	} catch {
		return {};
	}
}

export const modulesOf = (pack: string): string => join(packDir(pack), "node_modules");

/** Whether every package of package-lock.json is there in that version. npm notes in node_modules what it installed. */
export function isInstalled(pack: string): boolean {
	const wanted = Object.entries(packagesIn(join(packDir(pack), "package-lock.json"))).filter(([path]) => path !== "");
	const installed = packagesIn(join(modulesOf(pack), ".package-lock.json"));
	return (
		wanted.length > 0 &&
		wanted.every(([path, { version }]) => installed[path]?.version === version && existsSync(join(packDir(pack), path, "package.json")))
	);
}

export function installStep(pack: string, title: string, why: string, signal: AbortSignal): Step {
	const args = ["ci", "--prefix", inRepo(packDir(pack)), "--ignore-scripts", "--no-audit", "--no-fund"];
	return {
		title,
		why,
		async check() {
			if (isInstalled(pack)) return { found: "it is installed", ok: true };
			own(modulesOf(pack));
			return { found: "it is not installed", ok: false };
		},
		command: line("npm", args),
		async run() {
			own(modulesOf(pack)); // npm ci empties the folder, also behind a link
			await command("npm", args, { signal });
		},
	};
}

/** The last step of a setup: runs _kit/try.ts of the pack. It installs nothing, so it has no question. */
export async function realTest(w: Walk, pack: string, why: string): Promise<void> {
	w.heading("a real test", `${why} It installs\nnothing, so there is no question.`);
	const args = [inRepo(join(packDir(pack), "_kit", "try.ts"))];
	w.say(`  Command: ${line("node", args)}`);
	const out = await command(process.execPath, args, { signal: w.signal }).catch((err: Error) => {
		if (w.signal.aborted) throw new Stopped();
		throw new Error(`the test failed: ${err.message}`, { cause: err });
	});
	w.say(`  Done:    ${out.trim()}`);
}

/** Removes the folders of a pack in .typescriptlings that are empty. */
export async function removeEmptyState(pack: string): Promise<void> {
	const state = packState(pack);
	for (const dir of [join(state, "stages", "tmp"), join(state, "stages"), join(state, "tmp"), state, dirname(state)]) {
		if ((await readdir(dir).catch(() => ["none"])).length === 0) await rmdir(dir);
	}
}

/** What a pack says that needs only packages of npm. */
export interface Library extends Pick<Pack, "name" | "teaches" | "needs" | "download"> {
	/** The packages, as the title of the step, such as "the packages of OpenTelemetry". */
	packages: string;
	why: string;
	/** What the last step tries. */
	tries: string;
}

export function libraryPack({ packages, why, tries, ...pack }: Library): Pack {
	const { name } = pack;
	return {
		...pack,
		async setup(w) {
			w.of = 2;
			await w.step(installStep(name, packages, why, w.signal));
			await realTest(w, name, tries);
		},
		async missing() {
			return isInstalled(name) ? undefined : `${packages}, which are not installed. Install them with: ${setupCommand(name)}`;
		},
		async remove(w) {
			const modules = modulesOf(name);
			for (const path of [onFile(name), modules]) own(path);
			if (!existsSync(modules) && !isOn(pack)) return w.say(`There is nothing to remove: the pack ${name} is not set up.`);
			w.say(`Removing the extra pack ${name}\n`);
			w.say(`This deletes ${packages}:`);
			w.say(`  Delete:  ${inRepo(modules)}`);
			w.say("It leaves these alone:");
			w.say("  - what npm keeps in its own cache, because other programs may use it");
			w.say(`  - your code in extras/${name}/exercises and your progress in ${inRepo(packState(name))}`);
			await w.yes("Do this now?");
			for (const path of [onFile(name), modules]) own(path); // things may have changed while the question was open
			await rm(onFile(name), { force: true });
			await rm(modules, { recursive: true, force: true });
			await removeEmptyState(name);
			w.say(`\nDone. The pack ${name} is off.`);
		},
	};
}
