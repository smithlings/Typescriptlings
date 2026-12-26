// Node can import a JSON file as a module, but only when the import says it
// expects JSON. Without that, a file that turned out to be JavaScript where
// you expected data could run code in your program. The syntax looks like
// this for a CSS module in a browser:
//
//	import sheet from "./theme.css" with { type: "css" };
//
// The compiler gives the import the type of the file it finds on your disk.
// package.json ships as it is, so that type holds. build.json here is only a
// sample: the build server writes a new one for every release, and nothing
// compares that one with the type.
//
// Use JSON imports for small files that ship with the code. Read files that
// change while the program runs with readFile: an import is loaded once.
//
// Done when: `versionLine` is right, and a bad build.json stops the import:
//  - The name and version are from package.json, the build number (0 included)
//    and commit from build.json.
//  - Without a whole build number or a commit text, version.ts throws an error
//    that names build.json and the wrong field.
import buildJson from "./build.json" with { type: "json" };
import pkg from "./package.json" with { type: "json" };

function parseBuild(data: unknown): { number: number; commit: string } {
	if (typeof data !== "object" || data === null) throw new Error("build.json: not an object");
	if (!("number" in data) || typeof data.number !== "number" || !Number.isInteger(data.number)) {
		throw new Error("build.json: number must be a whole number");
	}
	if (!("commit" in data) || typeof data.commit !== "string") throw new Error("build.json: commit must be text");
	return { number: data.number, commit: data.commit };
}

const build = parseBuild(buildJson);

export function versionLine(): string {
	return `${pkg.name} ${pkg.version} (build ${build.number}, ${build.commit})`;
}
