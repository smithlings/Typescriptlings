// Iterators (generators, map.keys(), a stream of rows) now have map, filter,
// take, drop, flatMap, some, every, find and toArray of their own. Unlike the
// array methods, they are lazy: each value is pulled only when the next step
// asks for it, so take(3) stops reading after the third match.
//
//	Iterator.from(rows).filter(isActive).take(10).toArray();
//
// Spreading into an array first ([...rows].filter(...).slice(0, 10)) reads
// every row, which takes long on a large source and never ends on an
// endless one.
//
// Done when: `firstFlagged` returns the first n flagged ids of `AuditEvent`s
// in order and stops reading once it has them.
export interface AuditEvent {
	id: string;
	flagged: boolean;
}

export function firstFlagged(events: Iterable<AuditEvent>, n: number): string[] {
	return Iterator.from(events)
		.filter((e) => e.flagged)
		.map((e) => e.id)
		.take(n)
		.toArray();
}
