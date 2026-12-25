// The pack tracing needs packages of npm and nothing else. No program runs, and nothing is sent anywhere.
import { libraryPack } from "./npm.ts";

export const tracing = libraryPack({
	name: "tracing",
	teaches: "OpenTelemetry: spans that always end, one trace across two services, what never belongs in a span",
	needs: "the packages of OpenTelemetry, and about 15 MB of disk. No server and no account",
	download: "about 2 MB",
	packages: "the packages of OpenTelemetry",
	why: "The exercises make spans with OpenTelemetry and look at them in memory. The packages go\ninto extras/tracing/node_modules, with their types. No script of a package runs.",
	tries: "Two spans, one inside the other across an await, and a header that names the parent.",
});
