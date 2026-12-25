// I AM NOT DONE

// The path in a URL is text that a stranger wrote. In it, ".." means the folder
// above, and node:path follows it wherever it leads:
//
//	join("/srv/photos", "../keys.txt"); // "/srv/keys.txt"
//
// A regular expression can hurt you too. /^(a+)+$/ can divide "aaa" in 4 ways:
//
//	aaa    aa a    a aa    a a a
//
// In "aaa!" none of them fits, and it tries them all. Each further "a" doubles
// the work: 40 of them take hours, and meanwhile the server answers nobody.
//
// A school sends its worksheets to everybody who asks. The check in
// `worksheetPath` should keep the other files on that server private.
//
// Done when: the app from `createApp` sends each file in its folder, whatever
// the file is called:
//  - Every other path gets 404, also one that leads out of the folder.
//  - The answer comes at once for every name, short or 2000 letters long, from
//    the app and from `worksheetPath`.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { Hono } from "hono";

/** Letters and digits, with a separator here and there, and nothing else. */
const NAME = /^([\p{L}\d]*[ .\-_/]?)+$/u;

/** Where the worksheet is on the disk, or undefined when the name is not allowed. */
export function worksheetPath(folder: string, name: string): string | undefined {
	if (!NAME.test(name)) return undefined;
	return join(folder, name);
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
