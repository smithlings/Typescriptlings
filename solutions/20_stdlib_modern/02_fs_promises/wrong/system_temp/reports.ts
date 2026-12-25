// Wrong: writes the unfinished file to os.tmpdir(), from where a rename to another disk fails
// Caught by: the unfinished file is in the report's own folder
import { randomUUID } from "node:crypto";
import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

/** Writes the rows to root/YYYY/MM/name, creating folders as needed, and returns the path. */
export async function saveReport(root: string, year: number, month: number, name: string, rows: AsyncIterable<string>): Promise<string> {
	const dir = join(root, String(year), String(month).padStart(2, "0"));
	await mkdir(dir, { recursive: true });
	const path = join(dir, name);
	const partial = join(tmpdir(), `${randomUUID()}.partial`);
	try {
		await writeFile(partial, rows);
		await rename(partial, path);
	} catch (err) {
		await rm(partial, { force: true });
		throw err;
	}
	return path;
}
