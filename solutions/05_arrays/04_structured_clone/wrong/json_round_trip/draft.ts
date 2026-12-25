// Wrong: copies through JSON, which turns the Date into a string
// Caught by: editing a draft's nested fields leaves the saved post alone
export interface Post {
	title: string;
	tags: string[];
	author: { name: string };
	publishedAt: Date;
}

export function startDraft(saved: Post): Post {
	return JSON.parse(JSON.stringify(saved));
}
