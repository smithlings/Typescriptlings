// I AM NOT DONE

// A notification feed shows pinned notices first, then unread messages, then
// older ones, and the page only needs the first few. The sources are
// iterators: the older ones come from a database cursor that can hold years
// of rows. Spreading them into one array ([...a, ...b]) reads every source
// to the end before the page takes anything from it.
//
// Iterator.concat (ES2026) chains iterables into one lazy iterator, which
// pulls from the next source only once the one before it is used up:
//
//	Iterator.concat(headerRows, dataRows).drop(1).toArray();
//
// Done when: `firstPage` returns the first `size` `Notice`s in feed order and
// reads no further into the older notices than the page needs.
export interface Notice {
	id: string;
	text: string;
}

export function firstPage(pinned: readonly Notice[], unread: Iterable<Notice>, older: Iterable<Notice>, size: number): Notice[] {
	return [...pinned, ...unread, ...older].slice(0, size);
}
