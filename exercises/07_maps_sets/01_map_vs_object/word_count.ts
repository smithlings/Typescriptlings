// I AM NOT DONE

// A plain object used as a dictionary inherits keys from Object.prototype.
// counts["constructor"] already exists before you add anything, and a key
// such as "__proto__" from user input can change the object's prototype.
//
// A Map has no inherited keys, takes any value as a key, keeps insertion
// order, and has size:
//
//	const seen = new Map<string, Date>();
//	seen.set(ip, new Date());
//
// Done when: `wordCounts` counts every word in order of first appearance,
// including words such as "constructor" and "toString".
export function wordCounts(text: string): Map<string, number> {
	const counts: Record<string, number> = {};
	for (const word of text.toLowerCase().split(/\s+/).filter(Boolean)) {
		counts[word] = (counts[word] || 0) + 1;
	}
	return new Map(Object.entries(counts));
}
