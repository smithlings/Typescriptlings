// I AM NOT DONE

// CommonJS gave every file __dirname, __filename and require. ES modules do
// not have them; using them throws "__dirname is not defined in ES module
// scope". The type checker may not notice, because @types/node still
// declares them for CommonJS code. The ES module versions live on
// import.meta:
//
//	import.meta.filename                    // this file's path
//	new URL("./logo.svg", import.meta.url)  // a file next to this one
//
// Find files relative to the module, never to process.cwd(): the working
// directory is wherever someone happened to start the program.
//
// Done when: `loadTemplate` reads a template from the templates folder next
// to the module, whatever the working directory.
import { readFileSync } from "node:fs";
import { join } from "node:path";

export function loadTemplate(name: string): string {
	return readFileSync(join(__dirname, "templates", `${name}.html`), "utf8");
}
