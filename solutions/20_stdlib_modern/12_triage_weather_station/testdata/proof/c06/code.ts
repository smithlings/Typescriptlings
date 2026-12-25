import { readFile } from "node:fs/promises";

async function newestLine(path: string): Promise<string | undefined> {
	const text = await readFile(path, "utf8");
	return text.trimEnd().split("\n").at(-1);
}

export { newestLine };
