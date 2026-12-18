// A string's length counts UTF-16 code units, not the characters a person
// sees. "👍".length is 2, and a family emoji is 8. Slicing by length can cut
// an emoji in half and leave a broken character on screen.
//
// Intl.Segmenter splits text the way people read it. Each segment it yields is
// an object, with the text in its segment field:
//
//	for (const { segment } of seg.segment("naive")) console.log(segment);
//
// Count by what the user sees whenever a limit is visible: previews,
// counters, initials.
//
// TODO:
//  1. Count the text the way a reader would.
//  2. Cut it the same way, so no emoji is split.
//
// Done when: `preview` keeps at most max visible characters, ends in an
// ellipsis when it cuts, and never splits an emoji.
const graphemes = new Intl.Segmenter("en", { granularity: "grapheme" });

/** Shortens text to at most max visible characters, ending in "…" if cut. */
export function preview(text: string, max: number): string {
	const chars = Array.from(graphemes.segment(text), (s) => s.segment);
	if (chars.length <= max) return text;
	return `${chars.slice(0, max - 1).join("")}…`;
}
