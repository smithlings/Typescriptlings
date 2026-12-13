// A string's length counts UTF-16 code units, not the characters a person
// sees. "👍".length is 2, and "👨‍👩‍👧".length is 8. Slicing by length can cut an
// emoji in half and leave a broken character on screen.
//
// Intl.Segmenter splits text the way people read it, into graphemes:
//
//	const seg = new Intl.Segmenter("en", { granularity: "grapheme" });
//	const chars = Array.from(seg.segment(text), (s) => s.segment);
//
// Use it whenever a limit is about what the user sees: previews, counters,
// avatars made from initials.
//
// TODO:
//  1. Make preview count and cut by graphemes instead of length.
const graphemes = new Intl.Segmenter("en", { granularity: "grapheme" });

/** Shortens text to at most max visible characters, ending in "…" if cut. */
export function preview(text: string, max: number): string {
	const chars = Array.from(graphemes.segment(text), (s) => s.segment);
	if (chars.length <= max) return text;
	return `${chars.slice(0, max - 1).join("")}…`;
}
