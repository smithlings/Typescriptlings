import { readdir, readFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";

export const ROOT = join(import.meta.dirname, "..");
export const MARKER = "// I AM NOT DONE";

/** The exercise's name relative to its tree, such as 03_loops/02_entries. */
export const nameOf = (dir: string): string => relative(ROOT, dir).split(sep).slice(1).join("/");

/** solutions/<name>, for a directory in either tree. */
export const solutionOf = (dir: string): string => join(ROOT, "solutions", ...nameOf(dir).split("/"));

export const isTest = (file: string): boolean => file.endsWith(".test.ts");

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
