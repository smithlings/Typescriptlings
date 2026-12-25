// I AM NOT DONE

// Spread copies one level. [...items] and {...obj} make a new outer array or
// object, but the nested objects inside are still shared. Changing a nested
// field in the "copy" changes the original.
//
//	const shallow = { ...config };
//	shallow.db.host = "replica"; // config.db.host changed too
//
// The platform has a deep copy built in that also handles Dates, Maps, Sets
// and cycles. It cannot copy functions or class methods.
//
// TODO:
//  1. Make startDraft return a copy the editor can change at any depth.
//
// Done when: `startDraft` returns a draft whose tags, author and publishedAt
// can change without touching the saved post, and are of the same types.
export interface Post {
	title: string;
	tags: string[];
	author: { name: string };
	publishedAt: Date;
}

export function startDraft(saved: Post): Post {
	return { ...saved };
}
