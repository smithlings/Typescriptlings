// A notification badge: the user's name, then their unread count.
//
//	badge("Grace Hopper", "7")      // "Grace Hopper (7)"
//	badge("Grace Hopper", "250")    // "Grace Hopper (99+)"
//	badge("Grace Hopper", "0")      // "Grace Hopper"
//
// The count arrives as text from a header, so it may be junk. Junk means no
// badge. Names longer than 12 characters are cut, by what a person sees.
//
// TODO:
//  1. Parse the count strictly (03).
//  2. Cut the name by graphemes (04).
//  3. Leave the rest as it is, and keep every name const unless it changes.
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
