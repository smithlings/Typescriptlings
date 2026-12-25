/** Shortens a text to at most `max` characters and ends it with a dot if something was cut. */
export function shorten(text: string, max = 80): string {
	const characters = [...new Intl.Segmenter().segment(text)];
	if (characters.length <= max) return text;
	const kept = characters.slice(0, max - 1).map((c) => c.segment);
	return `${kept.join("").trimEnd()}.`;
}
