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

interface Rule {
	id: string;
	check: (subject: string, lines: readonly string[]) => string[];
}

const RULES: readonly Rule[] = [
	{
		id: "subject-length",
		check: (subject) => (subject.length > 72 ? [`subject is ${subject.length} characters, max 72`] : []),
	},
	{
		id: "subject-period",
		check: (subject) => (subject.endsWith(".") ? ["subject ends with a period"] : []),
	},
	{
		id: "blank-line",
		check: (_, lines) => (lines.length > 1 && lines[1] !== "" ? ["second line must be blank"] : []),
	},
	{
		id: "body-length",
		check: (_, lines) =>
			lines.flatMap((line, i) => (i >= 2 && line.length > 100 ? [`line ${i + 1} is ${line.length} characters, max 100`] : [])),
	},
];

export interface Options {
	off?: readonly string[];
}

export function checkMessage(message: string, options: Options = {}): string[] {
	const lines = message.replace(/\n+$/, "").split("\n");
	const subject = lines[0] ?? "";
	return RULES.filter((rule) => !options.off?.includes(rule.id)).flatMap((rule) =>
		rule.check(subject, lines).map((p) => `${rule.id}: ${p}`),
	);
}
