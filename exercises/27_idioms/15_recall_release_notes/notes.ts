// I AM NOT DONE

// The release script turns the notes for a version into the text that goes
// at the top of CHANGELOG.md: a heading with the version, then the notes as
// a numbered list in the order they were written. Blank notes, left over
// from a template, are dropped before numbering.
//
// One idea from an earlier chapter is wrong in this code.
//
// Done when: `releaseNotes` returns the heading and the numbered notes.
export function releaseNotes(version: string, notes: readonly string[]): string {
	const kept = notes.map((note) => note.trim()).filter((note) => note !== "");
	const lines = [`## ${version}`, ""];
	for (const i in kept) lines.push(`${i + 1}. ${kept[i]}`);
	return lines.join("\n");
}
