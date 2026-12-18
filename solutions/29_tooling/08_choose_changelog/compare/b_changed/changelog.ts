// Release notes are written by hand from `git log` and miss things. The
// commit subjects already follow a convention, so a script can write them:
//
//	feat: add CSV export           -> under "## Features"
//	fix(api): reject empty bodies  -> under "## Fixes", without the scope
//	feat!: drop Node 22            -> under "## Breaking" only
//	chore: bump deps               -> left out
//
// Sections appear in the order Breaking, Features, Fixes, empty ones are
// left out, and a blank line separates them. Lines keep the commits' order.
//
// Done when: `changelog` turns a list of `Commit`s into those notes.

export interface Commit {
	hash: string;
	subject: string;
}

interface Parsed {
	hash: string;
	type: string;
	scope: string | undefined;
	breaking: boolean;
	description: string;
}

interface Section {
	title: string;
	takes: (c: Parsed) => boolean;
}

const SECTIONS: readonly Section[] = [
	{ title: "Breaking", takes: (c) => c.breaking },
	{ title: "Features", takes: (c) => !c.breaking && c.type === "feat" },
	{ title: "Fixes", takes: (c) => !c.breaking && c.type === "fix" },
];

export function parse(hash: string, subject: string): Parsed | undefined {
	const m = /^(\w+)(?:\(([^)]*)\))?(!)?: (.+)$/.exec(subject);
	if (m === null) return undefined;
	return { hash, type: m[1]!, scope: m[2], breaking: m[3] === "!", description: m[4]! };
}

function render(section: Section, entries: readonly Parsed[]): string {
	return [`## ${section.title}`, ...entries.map((c) => `- ${c.description} (${c.hash})`)].join("\n");
}

export function changelog(commits: readonly Commit[]): string {
	const parsed = commits.map((c) => parse(c.hash, c.subject)).filter((c) => c !== undefined);
	return SECTIONS.map((s) => ({ s, entries: parsed.filter(s.takes) }))
		.filter(({ entries }) => entries.length > 0)
		.map(({ s, entries }) => render(s, entries))
		.join("\n\n");
}
