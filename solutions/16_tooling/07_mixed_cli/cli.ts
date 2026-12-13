// The entry point of a small deploy tool. main takes argv, the environment
// and where to write, and returns an exit code, so it can be tested without
// spawning a process. The real bin file is one line:
//
//	process.exitCode = main(process.argv.slice(2), process.env, { out: console.log, err: console.error });
//
// Exit codes follow sysexits.h: 64 for bad usage, 78 for bad configuration.
//
// TODO:
//  1. Replace the enum with an `as const` object and type (02).
//  2. Handle a missing command before using it (01).
import pkg from "./package.json" with { type: "json" };

export const ExitCode = { Ok: 0, Usage: 64, Config: 78 } as const;
export type ExitCode = (typeof ExitCode)[keyof typeof ExitCode];

export interface Io {
	out(line: string): void;
	err(line: string): void;
}

const USAGE = "usage: deploy <version|target>";

export function main(argv: readonly string[], env: Readonly<Record<string, string | undefined>>, io: Io): ExitCode {
	const command = argv[0];
	if (command === undefined) {
		io.err(USAGE);
		return ExitCode.Usage;
	}
	switch (command.toLowerCase()) {
		case "version":
			io.out(`${pkg.name} ${pkg.version}`);
			return ExitCode.Ok;
		case "target": {
			const url = env.DEPLOY_URL;
			if (url === undefined || !URL.canParse(url)) {
				io.err(`DEPLOY_URL must be a URL, got ${JSON.stringify(url)}`);
				return ExitCode.Config;
			}
			io.out(new URL(url).host);
			return ExitCode.Ok;
		}
		default:
			io.err(`unknown command ${JSON.stringify(command)}\n${USAGE}`);
			return ExitCode.Usage;
	}
}
