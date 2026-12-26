// Files keep growing past what anyone can review, and the team agreed on a
// limit of 300 lines. Reviewers forget to check, so the check should run on
// every commit, before the code leaves the laptop. git can run a script of
// yours at that moment, which is called a hook. The script gets the names of
// the staged files, those that go into the commit, and an exit code other
// than 0 stops the commit.
//
//	node toolong.ts --max 300 src/a.ts src/b.ts
//	over_450.txt: 450 lines (max 300)        and exit code 1
//
// A file of exactly 300 lines must pass, whether or not it ends in a
// newline and whatever line endings it uses. Every file over the limit is
// listed, not just the first, so one commit attempt shows all of them.
//
// Done when: `countLines` counts lines the way an editor shows them,
// `tooLong` lists every file over the limit, and running toolong.ts on
// corpus/ prints one line per long file and exits 1 (0 when none is long).
import { readFileSync } from "node:fs";

export function countLines(text: string): number {
	if (text === "") return 0;
	const lines = text.split(/\r?\n/);
	return lines.at(-1) === "" ? lines.length - 1 : lines.length;
}

export function tooLong(files: readonly { path: string; text: string }[], max: number): string[] {
	const problems: string[] = [];
	for (const { path, text } of files) {
		const n = countLines(text);
		if (n > max) problems.push(`${path}: ${n} lines (max ${max})`);
	}
	return problems;
}

if (import.meta.main) {
	const args = process.argv.slice(2);
	let max = 300;
	if (args[0] === "--max") {
		max = Number(args[1]);
		args.splice(0, 2);
	}
	const problems = tooLong(
		args.map((path) => ({ path, text: readFileSync(path, "utf8") })),
		max,
	);
	for (const p of problems) console.error(p);
	process.exitCode = problems.length > 0 ? 1 : 0;
}
