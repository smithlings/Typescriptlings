// I AM NOT DONE

// A temp folder, a file handle or a lock must be released however the code
// ends: a return, a throw, or the last line. try/finally does that
// (10_errors/06), with a level of nesting per resource. A `using` declaration
// does the same at the closing brace of its block. The value says how to
// clean up with [Symbol.dispose](), or [Symbol.asyncDispose]() for async
// work, declared with `await using`:
//
//	await using conn = await pool.connect(); // released at the closing brace
//
// Two resources clean up in reverse order on their own.
//
// Done when: `exportOrders` hands the upload a folder holding orders.csv, and
// the folder is gone afterwards, both when the upload succeeds and when it
// throws, with the upload's error still reaching the caller.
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
