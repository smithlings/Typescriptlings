// Node can import a JSON file as a module, but only when the import says it
// expects JSON:
//
//	import data from "./data.json" with { type: "json" };
//
// The attribute is a safety check. Without it, a server that answered with
// JavaScript where you expected JSON could run code in your program. Node
// refuses the import without it, and so does TypeScript under nodenext.
//
// Use it for small files that ship with the code, such as your own
// package.json for a --version flag. Read files that change at runtime with
// readFile and JSON.parse instead: an import is loaded once and cached.
//
// TODO:
//  1. Add the import attribute.
import pkg from "./package.json" with { type: "json" };

export function versionLine(): string {
	return `${pkg.name} ${pkg.version} (needs node ${pkg.engines.node})`;
}
