// I AM NOT DONE

// `using` declares a value that is cleaned up when the block ends, however
// it ends: a return, a throw, or the last line. The value says how to clean
// up with a [Symbol.dispose]() method, or [Symbol.asyncDispose]() for async
// work, which you then declare with `await using`:
//
//	await using conn = await pool.connect(); // released at the closing brace
//
// It does what try/finally does (10_errors/06), without the nesting, and two
// resources clean up in reverse order on their own. Temp folders, file
// handles, locks and database connections are the usual cases.
//
// TODO:
//  1. Declare scratch so its folder is deleted when exportOrders returns or
//     throws.
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

export class TempDir {
	readonly path: string;

	private constructor(path: string) {
		this.path = path;
	}

	static async create(prefix: string): Promise<TempDir> {
		return new TempDir(await mkdtemp(join(tmpdir(), prefix)));
	}

	async [Symbol.asyncDispose](): Promise<void> {
		await rm(this.path, { recursive: true, force: true });
	}
}

/** Writes the rows to a scratch folder and hands the folder to upload. */
export async function exportOrders(rows: readonly string[], upload: (dir: string) => Promise<void>): Promise<void> {
	const scratch = await TempDir.create("typescriptlings-export-");
	await writeFile(join(scratch.path, "orders.csv"), rows.join("\n"));
	await upload(scratch.path);
}
