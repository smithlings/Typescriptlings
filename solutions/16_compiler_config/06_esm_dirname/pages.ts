// CommonJS gave every file __dirname, __filename and require. ES modules do
// not have them; using them throws "__dirname is not defined in ES module
// scope". The type checker may not notice, because @types/node still
// declares them for CommonJS code. The ES module versions live on
// import.meta:
//
//	import.meta.filename                    // this file's path
//	new URL("./logo.svg", import.meta.url)  // a file next to this one
//
// A relative path given to the fs functions starts at the working directory,
// which is wherever someone happened to start the program. That is wrong for
// some files and right for others: ask who chose the path, the program or the
// person who started it.
//
// Done when: both functions work from any folder:
//  - `renderPage` finds the templates that ship next to pages.ts.
//  - `outputPath` puts the file name a user typed in the folder the user is in.
//    An absolute name stays as it is.
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const TEMPLATES = join(import.meta.dirname, "templates");

export function renderPage(template: string, name: string): string {
	const layout = readFileSync(join(TEMPLATES, "layout.html"), "utf8").trim();
	const page = readFileSync(join(TEMPLATES, `${template}.html`), "utf8").trim();
	return layout.replace("{{page}}", () => page.replace("{{name}}", () => name));
}

/** Where to write the page when the user passes --out file. */
export function outputPath(file: string): string {
	return resolve(file);
}
