// Wrong: finds the templates only from its own folder
// Caught by: the templates are found when the program starts in another folder
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const TEMPLATES = join(process.cwd(), "templates");

export function renderPage(template: string, name: string): string {
	const layout = readFileSync(join(TEMPLATES, "layout.html"), "utf8").trim();
	const page = readFileSync(join(TEMPLATES, `${template}.html`), "utf8").trim();
	return layout.replace("{{page}}", () => page.replace("{{name}}", () => name));
}

/** Where to write the page when the user passes --out file. */
export function outputPath(file: string): string {
	return resolve(file);
}
