// I AM NOT DONE

// Building a Map of lists used to take three lines and had a classic bug:
//
//	(index.get(tag) ?? []).push(id); // pushes into a new array, never stored
//
// getOrInsert(key, value) returns the existing value or stores and returns
// the default. getOrInsertComputed(key, fn) calls fn only when the key is
// missing, so the default is not built on every call:
//
//	index.getOrInsertComputed(tag, () => []).push(id);
//
// TODO:
//  1. Store the list for a new tag before pushing to it.
export interface Post {
	id: string;
	tags: readonly string[];
}

export function indexByTag(posts: readonly Post[]): Map<string, string[]> {
	const index = new Map<string, string[]>();
	for (const post of posts) {
		for (const tag of post.tags) (index.get(tag) ?? []).push(post.id);
	}
	return index;
}
