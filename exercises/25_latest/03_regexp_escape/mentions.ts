// I AM NOT DONE

// Building a RegExp from user input treats the input as a pattern: "1.5"
// also matches "105", and "c++" throws a SyntaxError. RegExp.escape turns any
// string into a pattern that matches exactly that text:
//
//	new RegExp(`^${RegExp.escape(prefix)}`, "i");
//
// For a plain substring check, includes() needs no regex at all. Reach for
// RegExp.escape when you need what only a regex gives: flags, anchors, or
// putting user text inside a larger pattern.
//
// TODO:
//  1. Escape the term before building the pattern.
/** Counts case-insensitive occurrences of a user-typed term in text. */
export function mentions(text: string, term: string): number {
	if (term === "") return 0;
	return text.match(new RegExp(term, "gi"))?.length ?? 0;
}
