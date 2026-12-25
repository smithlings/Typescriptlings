// I AM NOT DONE

// The pre-push hook runs the repo's checks one after another (type check,
// lint, tests) as child processes and collects their output. A developer
// who presses Ctrl+C, or a hook that hits its time limit, aborts the
// signal it passes in. One idea from an earlier chapter is wrong in this
// code: after an abort, checks keep running.
//
// Done when: `runChecks` returns each `Check`'s trimmed output, and an
// abort stops it quickly, with no check left running and none started after.

import { execFile } from "node:child_process";
import { promisify } from "node:util";

// execFile starts another program, a child process. promisify makes it return a promise,
// which is fulfilled with what the program has printed.
const exec = promisify(execFile);

export interface Check {
	name: string;
	command: string;
	args: readonly string[];
}

export async function runChecks(checks: readonly Check[], signal: AbortSignal): Promise<string[]> {
	const results: string[] = [];
	if (signal.aborted) return results;
	for (const check of checks) {
		const { stdout } = await exec(check.command, check.args);
		results.push(`${check.name}: ${stdout.trim()}`);
	}
	return results;
}
