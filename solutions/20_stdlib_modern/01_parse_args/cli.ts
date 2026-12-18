// A hand-written argument loop always misses a form: --port=8080 next to
// --port 8080, -p for --port, or a typo like --prot that it quietly treats
// as a file name. Node ships a parser, util.parseArgs, that knows all the
// forms, fills in defaults, and with strict: true throws on a flag it does
// not know, so a typo fails loudly. For a small CLI you do not need commander
// or yargs.
//
//	const { values, positionals } = parseArgs({
//		args,
//		options: { out: { type: "string", short: "o" } },
//		allowPositionals: true,
//	});
//
// Done when: `parseCli` reads --port/-p (default 8080) and --verbose/-v in
// every common form, keeps the other arguments as files, and throws for an
// unknown flag or a port that is not a number.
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
