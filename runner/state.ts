// The learner's progress that is not in their code: hints seen, first
// predictions and choices, stage snapshots. It lives in .typescriptlings/,
// which is gitignored.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { ROOT } from "./paths.ts";

export const STATE = join(ROOT, ".typescriptlings");

export async function readState(...parts: string[]): Promise<string | undefined> {
	try {
		return await readFile(join(STATE, ...parts), "utf8");
	} catch {
		return undefined;
	}
}

export async function writeState(text: string, ...parts: string[]): Promise<void> {
	const path = join(STATE, ...parts);
	await mkdir(dirname(path), { recursive: true });
	await writeFile(path, text);
}
