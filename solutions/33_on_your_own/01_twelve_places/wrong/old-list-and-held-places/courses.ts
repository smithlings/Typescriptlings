// Wrong: adds the places that are being saved to a list that may be older than the last booking
// Caught by: a list that took long to arrive does not give the last place away again
export interface Store {
	/** The names on the list of a course, which is empty for a new course. */
	names(course: string): Promise<string[]>;
	/** Puts a name on the list. Rejects if the name could not be saved. */
	add(course: string, name: string): Promise<void>;
}

const PLACES = 12;

export class Courses {
	readonly #store: Store;
	/** Places that are being saved at this moment. */
	readonly #held = new Map<string, number>();

	constructor(store: Store) {
		this.#store = store;
	}

	async book(course: string, name: string): Promise<string> {
		const names = await this.#store.names(course);
		const held = this.#held.get(course) ?? 0;
		if (names.length + held >= PLACES) return `Sorry, ${course} is full.`;
		this.#held.set(course, held + 1);
		try {
			await this.#store.add(course, name);
		} finally {
			this.#held.set(course, this.#held.get(course)! - 1);
		}
		return `${name}, you have a place in ${course}.`;
	}
}
