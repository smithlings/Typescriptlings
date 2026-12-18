// The entry point of a small deploy tool. main takes argv, the environment
// and where to write, and returns an exit code, so it can be tested without
// spawning a process. The real bin file is one line:
//
//	process.exitCode = main(process.argv.slice(2), process.env, { out: console.log, err: console.error });
//
// Exit codes follow sysexits.h: 64 for bad usage, 78 for bad configuration.
// Node runs this file by deleting its types (02), and the compiler checks
// it with noUncheckedIndexedAccess (01).
//
// Done when: cli.ts runs under Node's type stripping, `ExitCode` names
// `Ok`, `Usage` and `Config` as a value and a type, and `main` prints the
// usage and returns 64 for a missing or unknown command, given an `Io`.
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
