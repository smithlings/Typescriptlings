import { execFile } from "node:child_process";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);

export const ROOT = join(import.meta.dirname, "..");
export const MARKER = "// I AM NOT DONE";

const TSC = join(ROOT, "node_modules", ".bin", "tsc");
const CACHE = join(ROOT, "node_modules", ".cache", "typescriptlings");

export interface Result {
	dir: string;
	/** Which step failed, or undefined when the type-check and the tests passed. */
	failed: "types" | "tests" | undefined;
	/** The marker is still in one of the exercise's files. */
	pending: boolean;
	output: string;
}

export const isDone = (r: Result): boolean => r.failed === undefined && !r.pending;

/** The exercise's name relative to its tree, such as 03_loops/02_entries. */
export const nameOf = (dir: string): string => relative(ROOT, dir).split(sep).slice(1).join("/");

/** Every directory under tree that holds a *.test.ts file, in order. */
export async function exercises(tree: string): Promise<string[]> {
	const entries = await readdir(join(ROOT, tree), { recursive: true, withFileTypes: true });
	const dirs = new Set<string>();
	for (const e of entries) {
		if (e.isFile() && e.name.endsWith(".test.ts") && !e.parentPath.split(sep).includes("mutants")) {
			dirs.add(e.parentPath);
		}
	}
	return [...dirs].sort();
}

async function sources(dir: string): Promise<string[]> {
	const names = await readdir(dir);
	return names.filter((n) => n.endsWith(".ts")).sort();
}

async function typecheck(dir: string): Promise<string | undefined> {
	await mkdir(CACHE, { recursive: true });
	const config = join(CACHE, `${relative(ROOT, dir).replaceAll(sep, "__")}.json`);
	await writeFile(config, JSON.stringify({ extends: join(ROOT, "tsconfig.json"), include: [join(dir, "**", "*.ts")] }));
	try {
		await run(TSC, ["-p", config, "--pretty"], { cwd: ROOT });
		return undefined;
	} catch (err) {
		return outputOf(err);
	}
}

async function test(dir: string, files: string[]): Promise<string | undefined> {
	const tests = files.filter((f) => f.endsWith(".test.ts"));
	try {
		await run(process.execPath, ["--test", "--test-reporter=spec", ...tests], { cwd: dir });
		return undefined;
	} catch (err) {
		return outputOf(err);
	}
}

function outputOf(err: unknown): string {
	if (err !== null && typeof err === "object" && "stdout" in err && "stderr" in err) {
		return `${String(err.stdout)}${String(err.stderr)}`.trim();
	}
	throw err;
}

export async function check(dir: string): Promise<Result> {
	const files = await sources(dir);
	const texts = await Promise.all(files.map((f) => readFile(join(dir, f), "utf8")));
	const pending = texts.some((t) => t.includes(MARKER));

	const typeErrors = await typecheck(dir);
	if (typeErrors !== undefined) return { dir, failed: "types", pending, output: typeErrors };
	const testErrors = await test(dir, files);
	if (testErrors !== undefined) return { dir, failed: "tests", pending, output: testErrors };
	return { dir, failed: undefined, pending, output: "" };
}

/** Checks every directory, a few at a time, and returns the results in order. */
export async function checkAll(dirs: string[], limit = 4): Promise<Result[]> {
	const results: Result[] = new Array(dirs.length);
	let next = 0;
	const worker = async (): Promise<void> => {
		while (next < dirs.length) {
			const i = next++;
			results[i] = await check(dirs[i]!);
		}
	};
	await Promise.all(Array.from({ length: limit }, worker));
	return results;
}
