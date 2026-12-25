export interface Book {
	id: string;
	title: string;
	author: string;
	topics: string[];
}

/** All books of the shop, and an index that is built when the program starts. */
export class Catalog {
	readonly #books: ReadonlyMap<string, Book>;
	/** For each book everything that a search looks at, in small letters. */
	readonly #index: ReadonlyMap<string, string>;

	constructor(books: readonly Book[]) {
		this.#books = new Map(books.map((book) => [book.id, book]));
		this.#index = new Map(books.map((book) => [book.id, [book.title, book.author, ...book.topics].join("\n").toLowerCase()]));
	}

	book(id: string): Book | undefined {
		return this.#books.get(id);
	}

	/** The books that have the term in their title, their author or a topic. */
	search(term: string): Book[] {
		// People copy a word together with the space after it.
		const wanted = term.trim().toLowerCase();
		return [...this.#books.values()].filter((book) => this.#index.get(book.id)?.includes(wanted));
	}
}
