// Wrong: moves the slow pattern from worksheetPath into the app
// Caught by: a name is answered at once
import { readFile } from "node:fs/promises";
import { join, resolve, sep } from "node:path";
import { Hono } from "hono";

/** Letters and digits, with a separator here and there, and nothing else. */
const NAME = /^([\p{L}\d]*[ .\-_/]?)+$/u;

/** Where the worksheet is on the disk, or undefined when the name is not allowed. */
export function worksheetPath(folder: string, name: string): string | undefined {
	const root = resolve(folder);
	const path = join(root, name);
	// With the separator, or a neighbour called worksheets-old would count as inside.
	return path.startsWith(root + sep) ? path : undefined;
}

/** No such file, a folder, a file used as a folder, a name that is too long, and one with a zero byte. */
const NO_SUCH_FILE = new Set(["ENOENT", "EISDIR", "ENOTDIR", "ENAMETOOLONG", "ERR_INVALID_ARG_VALUE"]);

export function createApp(folder: string): Hono {
	const app = new Hono();
	app.get("/worksheets/:name{[\\s\\S]+}", async (c) => {
		const name = c.req.param("name");
		if (!NAME.test(name)) return c.notFound();
		const path = worksheetPath(folder, name);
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
