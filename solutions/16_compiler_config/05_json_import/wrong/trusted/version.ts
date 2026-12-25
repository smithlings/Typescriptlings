// Wrong: imports the JSON correctly and trusts the type of the sample
// Caught by: a release with the build.json {"number":"413","commit":"b01dfac"} says what is wrong with it
import build from "./build.json" with { type: "json" };
import pkg from "./package.json" with { type: "json" };

export function versionLine(): string {
	return `${pkg.name} ${pkg.version} (build ${build.number}, ${build.commit})`;
}
