// I AM NOT DONE

// A generator function (function*) returns an iterator that runs the body
// lazily: each yield hands out one value and pauses until the next one is
// asked for. for...of, spread and Array.from all consume it.
//
//	function* countdown(n: number) {
//		while (n > 0) yield n--;
//	}
//
// Use one when the input is large, slow or endless (lines of a log, rows
// from a cursor) and the caller may stop early. Building the whole result
// first reads every input item even when the caller wanted one chunk.
//
// TODO:
//  1. Make chunks a generator that yields each chunk as soon as it is full,
//     so a caller that stops early never reads the rest of the source.
export function chunks<T>(source: Iterable<T>, size: number): IterableIterator<T[]> {
	const all: T[][] = [];
	let chunk: T[] = [];
	for (const item of source) {
		chunk.push(item);
		if (chunk.length === size) {
			all.push(chunk);
			chunk = [];
		}
	}
	if (chunk.length > 0) all.push(chunk);
	return all.values();
}
