// Wrong: every save uses the same temporary name
// Caught by: two saves of one report at the same time do not mix
import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

/** Writes the rows to root/YYYY/MM/name, creating folders as needed, and returns the path. */
export async function saveReport(
	root: string,
	year: number,
	month: number,
	name: string,
	rows: AsyncIterable<string>,
): Promise<string> {
	const dir = join(root, String(year), String(month).padStart(2, "0"));
	await mkdir(dir, { recursive: true });
	const path = join(dir, name);
	// In the same folder, because a rename to another disk is not a single step.
	const partial = `${path}.partial`;
	try {
		await writeFile(partial, rows);
		await rename(partial, path);
	} catch (err) {
		await rm(partial, { force: true });
		throw err;
	}
	return path;
}
