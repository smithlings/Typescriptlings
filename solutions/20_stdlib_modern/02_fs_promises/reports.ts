// node:fs/promises is the file API to use in anything that serves requests.
// The *Sync functions block the whole process while the disk works, so one
// slow read stalls every other request.
//
// mkdir with { recursive: true } creates every missing parent folder, and it
// does not fail when the folder already exists, so you never need to check
// first (and checking first is a race anyway):
//
//	await mkdir(join(root, "2026", "03"), { recursive: true });
//
// In tests, make a fresh folder with mkdtemp under os.tmpdir() and delete it
// in t.after, so runs never see each other's files.
//
// TODO:
//  1. Make saveReport create the year and month folders, including when
//     they already exist.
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
