// Wrong: counts only the bookings since the program started
// Caught by: the thirteenth name is not put on the list
export interface Store {
	/** The names on the list of a course, which is empty for a new course. */
	names(course: string): Promise<string[]>;
	/** Puts a name on the list. Rejects if the name could not be saved. */
	add(course: string, name: string): Promise<void>;
}

const PLACES = 12;

export class Courses {
	readonly #store: Store;
	readonly #taken = new Map<string, number>();

	constructor(store: Store) {
		this.#store = store;
	}

	async book(course: string, name: string): Promise<string> {
		const taken = this.#taken.get(course) ?? 0;
		if (taken >= PLACES) return `Sorry, ${course} is full.`;
		this.#taken.set(course, taken + 1);
		try {
			await this.#store.add(course, name);
		} catch (err) {
			this.#taken.set(course, this.#taken.get(course)! - 1);
			throw err;
		}
		return `${name}, you have a place in ${course}.`;
	}
}
