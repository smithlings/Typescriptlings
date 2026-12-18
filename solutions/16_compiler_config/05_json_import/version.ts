// Node can import a JSON file as a module, but only when the import says it
// expects JSON. The attribute is a safety check: without it, a file that
// turned out to be JavaScript where you expected data could run code in your
// program. Node refuses such an import, and so does TypeScript under
// nodenext. The syntax looks like this for a CSS module in a browser:
//
//	import sheet from "./theme.css" with { type: "css" };
//
// Use JSON imports for small files that ship with the code, such as your own
// package.json for a --version flag. Read files that change at runtime with
// readFile and JSON.parse instead: an import is loaded once and cached.
//
// Done when: version.ts loads under Node and type-checks, and `versionLine`
// reads the name, version and node range from package.json.
import pkg from "./package.json" with { type: "json" };

export function versionLine(): string {
	return `${pkg.name} ${pkg.version} (needs node ${pkg.engines.node})`;
}
