// A notification badge: the user's name, then their unread count.
//
//	badge("Grace Hopper", "7")      // "Grace Hopper (7)"
//	badge("Grace Hopper", "250")    // "Grace Hopper (99+)"
//	badge("Grace Hopper", "0")      // "Grace Hopper"
//
// The count arrives as text from a header, so it may be junk, and junk means
// no badge. Names longer than 12 characters are cut, counted the way a person
// sees them.
//
// TODO:
//  1. Read the count strictly (03).
//  2. Shorten the name by visible characters (05).
//
// Done when: `badge` shows counts from 1 to 99, caps larger ones at 99+, shows
// no count for junk, and never splits an emoji in a long name.
const graphemes = new Intl.Segmenter("en", { granularity: "grapheme" });

function shorten(name: string, max: number): string {
	const chars = Array.from(graphemes.segment(name), (s) => s.segment);
	return chars.length <= max ? name : `${chars.slice(0, max - 1).join("")}…`;
}

export function badge(name: string, unreadHeader: string): string {
	const label = shorten(name, 12);
	const text = unreadHeader.trim();
	const unread = Number(text);
	// As in 03: "0x10" is 16 for Number, and 16 is written "16".
	if (!Number.isInteger(unread) || unread < 1 || String(unread) !== text) return label;
	return `${label} (${unread > 99 ? "99+" : unread})`;
}
