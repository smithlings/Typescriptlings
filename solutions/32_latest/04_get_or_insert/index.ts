// Building a Map of lists or counters used to take three steps: look the
// key up, store a fresh value if it was missing, then use what is stored.
// getOrInsert(key, value) returns the existing value or stores and returns
// the default. getOrInsertComputed(key, fn) calls fn only when the key is
// missing, so the default is not built on every call:
//
//	const visitors = new Map<string, Set<string>>();
//	visitors.getOrInsertComputed(page, () => new Set()).add(userId);
//
// Done when: `indexByTag` lists every post under each of its tags.
export interface Post {
	id: string;
	tags: readonly string[];
}

export function indexByTag(posts: readonly Post[]): Map<string, string[]> {
	const index = new Map<string, string[]>();
	for (const post of posts) {
		for (const tag of post.tags) index.getOrInsertComputed(tag, () => []).push(post.id);
	}
	return index;
}
