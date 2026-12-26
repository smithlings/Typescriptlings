// Wrong: fixes the template and leaves the layout to the working directory
// Caught by: the templates are found when the program starts in another folder
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const TEMPLATES = join(import.meta.dirname, "templates");

export function renderPage(template: string, name: string): string {
	const layout = readFileSync("templates/layout.html", "utf8").trim();
	const page = readFileSync(join(TEMPLATES, `${template}.html`), "utf8").trim();
	return layout.replace("{{page}}", () => page.replace("{{name}}", () => name));
}

/** Where to write the page when the user passes --out file. */
export function outputPath(file: string): string {
	return resolve(file);
}
