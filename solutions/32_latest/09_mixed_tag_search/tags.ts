// A tag index for a blog: posts are added as they are published, and the
// search box suggests tags that start with whatever the reader typed.
//
//	index.suggest("node.", 5) // ["node.js"], not "nodejs" too
//
// Done when: `TagIndex` keeps every post under a tag, and its suggestions
// match the typed prefix literally, case-insensitively, up to the limit.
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
