// The learner's progress that is not in their code: hints seen, first
// predictions and choices, stage snapshots. It lives in .typescriptlings/,
// which is gitignored.
import { randomUUID } from "node:crypto";
import { lstat, mkdir, mkdtemp, readdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { inRepo, STATE } from "./paths.ts";

export async function readState(...parts: string[]): Promise<string | undefined> {
	try {
		return await readFile(join(STATE, ...parts), "utf8");
	} catch {
		return undefined;
	}
}

/** Reads a JSON file of the state dir. A damaged one is set aside: lost progress must never stop an exercise. */
export async function readJson<T>(file: string, parse: (text: string) => T): Promise<T> {
	const text = await readState(file);
	if (text === undefined) return parse("{}");
	try {
		return parse(text);
	} catch {
		await rename(join(STATE, file), join(STATE, `${file}.damaged`));
		console.error(`${inRepo(join(STATE, file))} was damaged. It is now ${file}.damaged, and this part of your progress starts again.`);
		return parse("{}");
	}
}

export async function writeState(text: string, ...parts: string[]): Promise<void> {
	const path = join(STATE, ...parts);
	await mkdir(dirname(path), { recursive: true });
	// In one step, so that a runner in another terminal never reads half a file.
	const next = `${path}.${randomUUID()}.tmp`;
	await writeFile(next, text);
	try {
		await rename(next, path);
	} catch {
		// Windows refuses while another program has the file open.
		await rm(next, { force: true });
		await writeFile(path, text);
	}
}

const DAY = 24 * 60 * 60 * 1000;

const isLink = async (path: string): Promise<boolean> => (await lstat(path).catch(() => undefined))?.isSymbolicLink() ?? false;

/**
 * Removes what killed runs left behind. A day is longer than any run needs one
 * directory. Only names that scratch makes, and nothing behind a link: the
 * rest is somebody else's.
 */
async function sweep(): Promise<void> {
	for (const parent of [join(STATE, "tmp"), join(STATE, "stages", "tmp")]) {
		if ((await isLink(STATE)) || (await isLink(dirname(parent))) || (await isLink(parent))) continue;
		for (const name of await readdir(parent).catch(() => [])) {
			if (!/^(compare|types|wrong)-\w{6}$/.test(name)) continue;
			const path = join(parent, name);
			const info = await stat(path).catch(() => undefined);
			if (info !== undefined && Date.now() - info.mtimeMs > DAY) await rm(path, { recursive: true, force: true });
		}
	}
}

let swept: Promise<void> | undefined;

/**
 * A new directory of this run alone, which the caller removes. It is not under
 * node_modules: copies of the repo may share that one, and Node refuses to
 * strip types there.
 */
export async function scratch(prefix: "compare" | "types" | "wrong"): Promise<string> {
	swept ??= sweep();
	await swept;
	await mkdir(join(STATE, "tmp"), { recursive: true });
	return mkdtemp(join(STATE, "tmp", `${prefix}-`));
}
