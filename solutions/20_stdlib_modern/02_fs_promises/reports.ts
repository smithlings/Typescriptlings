// node:fs/promises is the file API to use in anything that serves requests.
// The *Sync functions block the whole process while the disk works.
//
// Writing takes time, and things go wrong halfway: the connection closes, the
// disk is full. writeFile empties the file first and fills it bit by bit, so
// until it is done, and forever if it fails, readers find half a file. Within
// one disk, renaming a file is a single step, even when the name is taken:
//
//	await rename("config.json.new", "config.json");
//
// Folders have a race of their own: if you check first whether one exists,
// another request can create it in between. Read the options mkdir takes.
//
// Done when: `saveReport` saves all rows to root/YYYY/MM/name or changes nothing:
//  - It creates missing folders and never blocks the process.
//  - Readers see the old report until the new one is complete. Keep the
//    unfinished file in the report's own folder.
//  - A failed save leaves no other file behind and passes the error on.
//  - Two saves of one report at the same time do not mix.
import { randomUUID } from "node:crypto";
import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

/**
 * Writes the rows to root/YYYY/MM/name, creating folders as needed, and returns the path.
 * An `AsyncIterable` is anything that `for await` can go through, such as an async generator.
 */
export async function saveReport(root: string, year: number, month: number, name: string, rows: AsyncIterable<string>): Promise<string> {
	const dir = join(root, String(year), String(month).padStart(2, "0"));
	await mkdir(dir, { recursive: true });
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
