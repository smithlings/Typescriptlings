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

const SUBJECT = /^(\w+)(?:\([^)]*\))?(!)?: (.+)$/;

export function changelog(commits: readonly Commit[]): string {
	const breaking: string[] = [];
	const features: string[] = [];
	const fixes: string[] = [];
	for (const { hash, subject } of commits) {
		const m = SUBJECT.exec(subject);
		if (m === null) continue;
		const [, type, bang, text] = m;
		const line = `- ${text} (${hash})`;
		if (bang === "!") breaking.push(line);
		else if (type === "feat") features.push(line);
		else if (type === "fix") fixes.push(line);
	}
	const sections: string[] = [];
	if (breaking.length > 0) sections.push(["## Breaking", ...breaking].join("\n"));
	if (features.length > 0) sections.push(["## Features", ...features].join("\n"));
	if (fixes.length > 0) sections.push(["## Fixes", ...fixes].join("\n"));
	return sections.join("\n\n");
}
