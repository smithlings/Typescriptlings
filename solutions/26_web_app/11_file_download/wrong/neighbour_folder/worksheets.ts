// Wrong: compares the start without a separator, so worksheets-answers counts as inside
// Caught by: a path that leads out of the folder gets 404
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { Hono } from "hono";

/** Where the worksheet is on the disk, or undefined when the name is not allowed. */
export function worksheetPath(folder: string, name: string): string | undefined {
	const root = resolve(folder);
	const path = join(root, name);
	return path.startsWith(root) ? path : undefined;
}

/** No such file, a folder, a file used as a folder, a name that is too long, and one with a zero byte. */
const NO_SUCH_FILE = new Set(["ENOENT", "EISDIR", "ENOTDIR", "ENAMETOOLONG", "ERR_INVALID_ARG_VALUE"]);

export function createApp(folder: string): Hono {
	const app = new Hono();
	app.get("/worksheets/:name{[\\s\\S]+}", async (c) => {
		const path = worksheetPath(folder, c.req.param("name"));
		if (path === undefined) return c.notFound();
		try {
			return c.text(await readFile(path, "utf8"));
		} catch (err) {
			if (NO_SUCH_FILE.has((err as NodeJS.ErrnoException).code ?? "")) return c.notFound();
			throw err;
		}
	});
	return app;
}
