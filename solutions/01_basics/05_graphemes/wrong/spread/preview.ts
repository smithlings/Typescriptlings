// Wrong: spreads the text, which takes a family emoji apart
// Caught by: an emoji is never cut in half
/** Shortens text to at most max visible characters, ending in "…" if cut. */
export function preview(text: string, max: number): string {
	const chars = [...text];
	if (chars.length <= max) return text;
	return `${chars.slice(0, max - 1).join("")}…`;
}
