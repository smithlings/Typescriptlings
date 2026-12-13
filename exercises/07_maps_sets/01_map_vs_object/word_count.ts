// I AM NOT DONE

// A plain object used as a dictionary inherits keys from Object.prototype.
// counts["constructor"] already exists before you add anything, and a key
// such as "__proto__" from user input can change the object's prototype.
//
// For keys that come from data, use a Map. It has no inherited keys, any value
// can be a key, it keeps insertion order, and size is one property away.
//
//	const counts = new Map<string, number>();
//	counts.set(word, (counts.get(word) ?? 0) + 1);
//
// TODO:
//  1. Count words with a Map instead of an object.
export function wordCounts(text: string): Map<string, number> {
	const counts: Record<string, number> = {};
	for (const word of text.toLowerCase().split(/\s+/).filter(Boolean)) {
		counts[word] = (counts[word] || 0) + 1;
	}
	return new Map(Object.entries(counts));
}
