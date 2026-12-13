// Node ships an argument parser: util.parseArgs. It handles --port 8080,
// --port=8080, -v, positionals and defaults, and with strict: true it throws
// on a flag it does not know, so a typo like --prot fails loudly instead of
// being ignored. For a small CLI you do not need commander or yargs, and a
// hand-written loop always misses one of those forms.
//
//	const { values, positionals } = parseArgs({
//		args,
//		options: { out: { type: "string", short: "o" } },
//		allowPositionals: true,
//	});
//
// TODO:
//  1. Replace the hand-written loop with parseArgs, strict, with defaults
//     of "8080" for port and false for verbose.
import { parseArgs } from "node:util";

export interface CliOptions {
	port: number;
	verbose: boolean;
	files: string[];
}

export function parseCli(argv: readonly string[]): CliOptions {
	const { values, positionals } = parseArgs({
		args: [...argv],
		options: {
			port: { type: "string", short: "p", default: "8080" },
			verbose: { type: "boolean", short: "v", default: false },
		},
		allowPositionals: true,
		strict: true,
	});
	const portText = values.port;
	const verbose = values.verbose;
	const files = positionals;

	const port = Number(portText);
	if (!Number.isInteger(port) || port < 1 || port > 65535) {
		throw new RangeError(`--port must be a whole number from 1 to 65535, got ${portText}`);
	}
	return { port, verbose, files };
}
