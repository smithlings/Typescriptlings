// Commit messages get squashed, cut off in `git log --oneline` and quoted
// in release notes, so the team has rules for them. A commit-msg hook calls
// this module with the message and blocks the commit if it gets problems:
//
//	subject (first line) at most 72 characters, not ending in "."
//	second line blank, if there is one
//	body lines at most 100 characters
//
// A long body line is a body problem, not a subject problem.
//
// Done when: `checkMessage` returns one sentence per broken rule, in the
// order above, and an empty list for a good message.

export interface Options {
	off?: readonly string[];
}

export function checkMessage(message: string, options: Options = {}): string[] {
	const on = (id: string): boolean => !options.off?.includes(id);
	const lines = message.replace(/\n+$/, "").split("\n");
	const subject = lines[0] ?? "";
	const problems: string[] = [];
	if (on("subject-length") && subject.length > 72) problems.push(`subject-length: subject is ${subject.length} characters, max 72`);
	if (on("subject-period") && subject.endsWith(".")) problems.push("subject-period: subject ends with a period");
	if (on("blank-line") && lines.length > 1 && lines[1] !== "") problems.push("blank-line: second line must be blank");
	if (on("body-length")) {
		lines.slice(2).forEach((line, i) => {
			if (line.length > 100) problems.push(`body-length: line ${i + 3} is ${line.length} characters, max 100`);
		});
	}
	return problems;
}
