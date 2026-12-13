// I AM NOT DONE

// Spread copies one level. [...items] and {...obj} make a new outer array or
// object, but nested objects inside are still shared. Changing a nested field
// in the "copy" changes the original.
//
// structuredClone(value) copies all the way down, and handles Dates, Maps,
// Sets and cycles. It cannot copy functions or class methods.
//
//	const draft = structuredClone(saved);
//
// TODO:
//  1. Make startDraft return a copy the editor can change freely.
export interface Post {
	title: string;
	tags: string[];
	author: { name: string };
}

export function startDraft(saved: Post): Post {
	return { ...saved };
}
