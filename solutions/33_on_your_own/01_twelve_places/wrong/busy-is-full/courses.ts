// Wrong: says that the course is full while somebody else is booking
// Caught by: fourteen people at the same moment fill the course, and no more
export interface Store {
	/** The names on the list of a course, which is empty for a new course. */
	names(course: string): Promise<string[]>;
	/** Puts a name on the list. Rejects if the name could not be saved. */
	add(course: string, name: string): Promise<void>;
}

const PLACES = 12;

export class Courses {
	readonly #store: Store;
	readonly #busy = new Set<string>();

	constructor(store: Store) {
		this.#store = store;
	}

	async book(course: string, name: string): Promise<string> {
		if (this.#busy.has(course)) return `Sorry, ${course} is full.`;
		this.#busy.add(course);
		try {
			const names = await this.#store.names(course);
			if (names.length >= PLACES) return `Sorry, ${course} is full.`;
			await this.#store.add(course, name);
			return `${name}, you have a place in ${course}.`;
		} finally {
			this.#busy.delete(course);
		}
	}
}
