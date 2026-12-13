// A tag index for a blog: posts are added as they are published, and the
// search box suggests tags that start with whatever the reader typed.
//
//	index.suggest("node.", 5) // ["node.js"], not "nodejs" too
//
// TODO:
//  1. Add each post to its tags' sets with getOrInsertComputed (04), so a
//     tag keeps every post.
//  2. Escape the typed prefix (03).
//  3. Keep suggest lazy with the iterator helpers on keys() (01).
export interface Post {
	id: string;
	tags: readonly string[];
}

export class TagIndex {
	readonly #byTag = new Map<string, Set<string>>();

	add(post: Post): void {
		for (const tag of post.tags) {
			this.#byTag.getOrInsertComputed(tag.toLowerCase(), () => new Set()).add(post.id);
		}
	}

	posts(tag: string): ReadonlySet<string> {
		return this.#byTag.get(tag.toLowerCase()) ?? new Set();
	}

	suggest(prefix: string, limit: number): string[] {
		const pattern = new RegExp(`^${RegExp.escape(prefix)}`, "i");
		return this.#byTag
			.keys()
			.filter((tag) => pattern.test(tag))
			.take(limit)
			.toArray();
	}
}
