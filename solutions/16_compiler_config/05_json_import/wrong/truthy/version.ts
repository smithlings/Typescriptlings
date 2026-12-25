// Wrong: checks that the fields are not empty, which refuses 0 and lets text through as a number
// Caught by: a release has its own build number, and 0 is one
import buildJson from "./build.json" with { type: "json" };
import pkg from "./package.json" with { type: "json" };

function parseBuild(data: unknown): { number: number; commit: string } {
	if (typeof data !== "object" || data === null) throw new Error("build.json: not an object");
	if (!("number" in data) || !data.number) {
		throw new Error("build.json: number must be a whole number");
	}
	if (!("commit" in data) || typeof data.commit !== "string") throw new Error("build.json: commit must be text");
	return { number: data.number as number, commit: data.commit };
}

const build = parseBuild(buildJson);

export function versionLine(): string {
	return `${pkg.name} ${pkg.version} (build ${build.number}, ${build.commit})`;
}
