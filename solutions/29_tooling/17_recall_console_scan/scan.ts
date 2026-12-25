// The build server lists every console.log left in the source tree, as
// "file:line", so a reviewer can see them before a release. Files the
// build writes start with a "// @generated" line and are not ours to
// clean, so the scan leaves them out.
//
// Since the API client became a generated file, the list is full of its
// console.log lines, and the release reviewer has to wade through them.
//
// Done when: `findConsoleLogs` lists "file:line" for each console.log in
// the .ts files under a directory, sorted by file, and leaves out every
// file whose first line is `// @generated` and nothing else.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const generatedMarker = "// @generated";

export function findConsoleLogs(dir: string): string[] {
	const files = readdirSync(dir, { recursive: true, encoding: "utf8" })
		.filter((file) => file.endsWith(".ts"))
		.sort();
	const found: string[] = [];
	eachFile: for (const file of files) {
		const lines = readFileSync(join(dir, file), "utf8").split("\n");
		for (const [i, line] of lines.entries()) {
			if (i === 0 && line.trim() === generatedMarker) continue eachFile;
			if (line.includes("console.log(")) found.push(`${file.replaceAll("\\", "/")}:${i + 1}`);
		}
	}
	return found;
}
