// Wrong: looks at the list and adds the name later, so two people can see the same free place
// Caught by: two people who book the last place at the same moment do not both get it
export interface Store {
	/** The names on the list of a course, which is empty for a new course. */
	names(course: string): Promise<string[]>;
	/** Puts a name on the list. Rejects if the name could not be saved. */
	add(course: string, name: string): Promise<void>;
}

const PLACES = 12;

export class Courses {
	readonly #store: Store;

	constructor(store: Store) {
		this.#store = store;
	}

	async book(course: string, name: string): Promise<string> {
		const names = await this.#store.names(course);
		if (names.length >= PLACES) return `Sorry, ${course} is full.`;
		await this.#store.add(course, name);
		return `${name}, you have a place in ${course}.`;
	}
}
