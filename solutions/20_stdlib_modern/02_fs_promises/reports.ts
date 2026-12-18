// node:fs/promises is the file API to use in anything that serves requests.
// The *Sync functions block the whole process while the disk works, so one
// slow read stalls every other request.
//
// Creating a folder raises two questions: what if its parent is missing, and
// what if it already exists? Checking first with access() or stat() is a
// race, because another request can create the folder between the check and
// the mkdir. Read the options mkdir takes:
//
//	await mkdir(dir, { mode: 0o750 });
//
// In tests, make a fresh folder with mkdtemp under os.tmpdir() and delete it
// in t.after, so runs never see each other's files.
//
// Done when: `saveReport` writes the file to root/YYYY/MM/name, creating the
// folders on the first report of a month and not failing on the second.
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

/** Writes body to root/YYYY/MM/name, creating folders as needed, and returns the path. */
export async function saveReport(root: string, year: number, month: number, name: string, body: string): Promise<string> {
	const dir = join(root, String(year), String(month).padStart(2, "0"));
	await mkdir(dir, { recursive: true });
	const path = join(dir, name);
	await writeFile(path, body);
	return path;
}
