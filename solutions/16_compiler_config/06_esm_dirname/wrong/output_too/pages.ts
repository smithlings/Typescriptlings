// Wrong: also puts the user's output file next to the module
// Caught by: a file name the user typed is in the user's folder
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
	return resolve(import.meta.dirname, file);
}
