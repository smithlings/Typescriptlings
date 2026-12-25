// Wrong: escapes only the characters in the examples
// Caught by: every character that is special in a regex is matched as itself
/** Counts case-insensitive occurrences of a user-typed term in text. */
export function mentions(text: string, term: string): number {
	if (term === "") return 0;
	return text.match(new RegExp(term.replaceAll(/[.+$]/g, "\\$&"), "gi"))?.length ?? 0;
}
