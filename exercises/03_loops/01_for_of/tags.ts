// I AM NOT DONE

// for...of walks the values of anything iterable: arrays, strings, Maps,
// Sets. for...in walks the keys of an object, as strings, including keys
// inherited from its prototype. On an array, for...in gives "0", "1", "2".
//
//	for (const tag of tags) { ... } // the values
//
// Use for...of for arrays, and Object.entries for objects.
//
// TODO:
//  1. Loop over the values of tags, not their indexes.
export function hashtags(tags: readonly string[]): string {
	const out: string[] = [];
	for (const tag in tags) out.push(`#${tag}`);
	return out.join(" ");
}
