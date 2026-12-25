// Wrong: Number also reads 0x10 as 16 and 1e2 as 100
// Caught by: zero, empty and junk counts show no badge
const graphemes = new Intl.Segmenter("en", { granularity: "grapheme" });

function shorten(name: string, max: number): string {
	const chars = Array.from(graphemes.segment(name), (s) => s.segment);
	return chars.length <= max ? name : `${chars.slice(0, max - 1).join("")}…`;
}

export function badge(name: string, unreadHeader: string): string {
	const label = shorten(name, 12);
	const text = unreadHeader.trim();
	const unread = text === "" ? NaN : Number(text);
	if (!Number.isInteger(unread) || unread < 1) return label;
	return `${label} (${unread > 99 ? "99+" : unread})`;
}
