// I AM NOT DONE

// A generator function (function*) returns an iterator that runs the body
// lazily: each yield hands out one value and pauses until the next one is
// asked for. for...of, spread and Array.from all consume it.
//
//	function* countdown(n: number) {
//		while (n > 0) yield n--;
//	}
//
// The source here may be large, slow or endless (lines of a log, rows from a
// cursor), and the caller may stop after one chunk. Building the whole result
// first reads every item of the source even then.
//
// Done when: `chunks` groups items into arrays of size, with a short last
// chunk, and taking a few chunks reads only that many items of the source.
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
