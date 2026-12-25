import { readdir, readFile, realpath, stat } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";

/** The folder of the repo. */
export const REPO = join(import.meta.dirname, "..");
/** The folder with exercises/ and solutions/: that of the repo, or that of a pack while pack.ts uses it. */
export let ROOT = REPO;
/** Where the runner keeps the learner's progress. It is gitignored. */
export let STATE = join(REPO, ".typescriptlings");

export function useFolders(root: string, state: string): void {
	ROOT = root;
	STATE = state;
}

/** A path as a learner reads it: from the folder of the repo, with forward slashes. */
export const inRepo = (path: string): string => relative(REPO, path).replaceAll(sep, "/");

export const MARKER = "// I AM NOT DONE";

/** The exercise's name relative to its tree, such as 03_loops/02_entries. The copies of inCopy are in STATE. */
export const nameOf = (dir: string): string =>
	relative(dir.startsWith(STATE + sep) ? dirname(STATE) : ROOT, dir)
		.split(sep)
		.slice(1)
		.join("/");

/** solutions/<name>, for a directory in either tree. */
export const solutionOf = (dir: string): string => join(ROOT, "solutions", ...nameOf(dir).split("/"));

/** A part of a name that several exercises have. */
export class Ambiguous extends Error {}

/** The one name that is `wanted` or, failing that, contains it. A whole name wins over longer ones that contain it. */
export function findName(wanted: string, names: readonly string[]): string {
	const part = wanted
		.replaceAll("\\", "/")
		.replace(/^exercises\//, "")
		.replace(/^\/+|\/+$/g, "");
	if (names.includes(part)) return part;
	const found = part === "" ? [] : names.filter((n) => n.includes(part));
	if (found.length === 1) return found[0]!;
	if (found.length === 0) throw new Error(`no exercise is called "${wanted}". npm run list shows all names`);
	throw new Ambiguous(`"${wanted}" fits ${found.length} exercises, such as ${found[0]} and ${found[1]}; use more of the name`);
}

export const isTest = (file: string): boolean => file.endsWith(".test.ts");

/** The files that make a directory a document exercise: judged on answers, with no code to edit. */
export const DOCUMENTS = ["TRIAGE.md", "REVIEW.md", "FIRST.md"] as const;
export type DocumentFile = (typeof DOCUMENTS)[number];

/** The document of a document exercise, or undefined for a code exercise. */
export async function documentOf(dir: string): Promise<DocumentFile | undefined> {
	const files = await readdir(dir);
	return DOCUMENTS.find((d) => files.includes(d));
}

/** Directories inside an exercise whose files are not the learner's code. */
export const NOT_SOURCE: ReadonlySet<string> = new Set(["mutants", "compare", "reference", "testdata", "proof", "wrong"]);

/** Every file under dir, as sorted paths relative to it with forward slashes; none when dir does not exist. */
export async function filesUnder(dir: string): Promise<string[]> {
	try {
		const entries = await readdir(dir, { recursive: true, withFileTypes: true });
		return entries
			.filter((e) => e.isFile())
			.map((e) => relative(dir, join(e.parentPath, e.name)).replaceAll(sep, "/"))
			.sort();
	} catch {
		return [];
	}
}

/** The .ts files directly in dir, sorted. */
export async function tsFiles(dir: string): Promise<string[]> {
	try {
		return (await readdir(dir)).filter((n) => n.endsWith(".ts")).sort();
	} catch {
		return [];
	}
}

/** The non-test .ts files directly in dir, by name. */
export async function readSources(dir: string): Promise<Map<string, string>> {
	const out = new Map<string, string>();
	for (const f of await tsFiles(dir)) {
		if (!isTest(f)) out.set(f, await readFile(join(dir, f), "utf8"));
	}
	return out;
}

export async function readOptional(path: string): Promise<string | undefined> {
	try {
		return await readFile(path, "utf8");
	} catch {
		return undefined;
	}
}

/**
 * An exercise that ships no code has two files next to its test. BRIEF.md says
 * what the program has to do. WHERE holds the marker until the learner writes
 * the folder of their own program into it.
 */
export const BRIEF = "BRIEF.md";
const WHERE = "WHERE";

/** Whether the marker is still in a .ts file of the exercise, or in WHERE. */
export async function hasMarker(dir: string): Promise<boolean> {
	const texts = await Promise.all([...(await tsFiles(dir)), WHERE].map((f) => readOptional(join(dir, f))));
	return texts.some((t) => t?.includes(MARKER));
}

/**
 * The folder that WHERE in dir names, or undefined while it names none with a
 * package.json. watch follows that folder, so a home directory written by
 * mistake must not count.
 */
export async function programDir(dir: string): Promise<string | undefined> {
	const folder = await namedDir(dir);
	if (folder === undefined || (await readOptional(join(folder, "package.json"))) === undefined) return undefined;
	return folder;
}

/** The folder that WHERE in dir names, if there is one. */
export async function namedDir(dir: string): Promise<string | undefined> {
	const line = ((await readOptional(join(dir, WHERE))) ?? "")
		.split("\n")
		.map((l) => l.trim())
		.find((l) => l !== "" && !l.startsWith("//"));
	if (line === undefined) return undefined;
	try {
		const folder = await realpath(resolve(dir, line));
		return (await stat(folder)).isDirectory() ? folder : undefined;
	} catch {
		return undefined;
	}
}

/** The directories that are not below another one in dirs, which is sorted. */
export function dropNested(dirs: string[]): string[] {
	const out: string[] = [];
	for (const d of dirs) if (!out.some((above) => d.startsWith(above + sep))) out.push(d);
	return out;
}
