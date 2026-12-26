// This exercise grows in stages, like a feature after it ships. The runner shows
// the next stage's tests once this one passes. After each stage it prints how many
// lines and files you changed, next to the reference.
//
// The desk of a library looks up a book by its ISBN, and goes through the whole list of
// 60,000 books each time. `index` goes through the list once and remembers where each book is:
//
//	const byIsbn = index(books, "isbn");
//	byIsbn.get("978-0-14-044913-6"); // the book, or undefined
//
// Done when: `index` passes the tests of every stage, and:
//  - `get` gives the `Book` with exactly this ISBN, or undefined if there is none, whatever
//    somebody types at the desk.
//  - the list is read once, however often `get` is called.
//  - your code has no `any`, no `!` and no `as`.
export interface Book {
	isbn: string;
	title: string;
	author: string;
}

export function index<T, K extends keyof T>(items: readonly T[], field: K) {
	const found = Map.groupBy(items, (item) => item[field]);
	return {
		/** The first item with this value. */
		get: (value: T[K]): T | undefined => found.get(value)?.[0],
		/** All items with this value, in the order of the list. */
		all: (value: T[K]): T[] => [...(found.get(value) ?? [])],
	};
}
