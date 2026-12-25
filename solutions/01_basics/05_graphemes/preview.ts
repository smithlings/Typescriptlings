// A string's length counts code units, the small pieces that text is stored
// in, not the characters a person sees. "👍".length is 2, and a family emoji
// is 8. Slicing by length can cut an emoji in half and leave a broken
// character on screen. `[...text]` is only half an answer: it keeps "👍" whole,
// but a family is three people joined by signs that nobody sees, and it takes
// them apart.
//
// `graphemes` below splits text the way people read it. It gives an object for
// each visible character, and `{ segment }` takes the field `segment`, the
// text, out of that object:
//
//	for (const { segment } of graphemes.segment("naive")) console.log(segment);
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
