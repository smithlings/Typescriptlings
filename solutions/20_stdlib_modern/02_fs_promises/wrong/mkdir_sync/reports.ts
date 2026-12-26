// Wrong: creates the folder with mkdirSync, which blocks every other request
// Caught by: saving a report does not block the process
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { rename, rm, writeFile } from "node:fs/promises";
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
	mkdirSync(dir, { recursive: true });
	const path = join(dir, name);
	// In the same folder, because a rename to another disk is not a single step.
	const partial = `${path}.${randomUUID()}.partial`;
	try {
		await writeFile(partial, rows);
		await rename(partial, path);
	} catch (err) {
		await rm(partial, { force: true });
		throw err;
	}
	return path;
}
