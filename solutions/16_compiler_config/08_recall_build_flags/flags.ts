// The command-line flags of a build tool, read with util.parseArgs.
// --concurrency says how many files to compile at once (4 by default) and
// --out-dir where to write them. A bad flag must stop the build with a
// message before any work starts: a typo such as --concurrency 8x that
// quietly runs with some other number makes a slow build nobody can
// explain. An idea from an earlier chapter is wrong in this code.
//
// Done when: `parseBuildArgs` returns `BuildOptions` for valid flags, and
// an error message naming --concurrency for any value that is not a whole
// number of 1 or more.
import { parseArgs } from "node:util";

export interface BuildOptions {
	concurrency: number;
	outDir: string;
}

export function parseBuildArgs(argv: readonly string[]): BuildOptions | string {
	const { values } = parseArgs({
		args: [...argv],
		options: {
			concurrency: { type: "string", default: "4" },
			"out-dir": { type: "string", default: "dist" },
		},
	});
	const concurrency = values.concurrency.trim() === "" ? Number.NaN : Number(values.concurrency);
	if (!Number.isInteger(concurrency) || concurrency < 1) {
		return `--concurrency must be a whole number of 1 or more, got ${JSON.stringify(values.concurrency)}`;
	}
	return { concurrency, outDir: values["out-dir"] };
}
