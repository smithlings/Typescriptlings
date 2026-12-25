// Wrong: one failed booking makes every later one fail, because they wait for its promise
// Caught by: a booking that fails gives its place back
export interface Store {
	/** The names on the list of a course, which is empty for a new course. */
	names(course: string): Promise<string[]>;
	/** Puts a name on the list. Rejects if the name could not be saved. */
	add(course: string, name: string): Promise<void>;
}

const PLACES = 12;

export class Courses {
	readonly #store: Store;
	/** The end of the last booking of each course. */
	readonly #last = new Map<string, Promise<unknown>>();

	constructor(store: Store) {
		this.#store = store;
	}

	/** Returns the text that the visitor reads. Bookings for one course go one after the other. */
	book(course: string, name: string): Promise<string> {
		const before = this.#last.get(course) ?? Promise.resolve();
		const mine = before.then(() => this.#take(course, name));
		this.#last.set(course, mine);
		return mine;
	}

	async #take(course: string, name: string): Promise<string> {
		const names = await this.#store.names(course);
		if (names.length >= PLACES) return `Sorry, ${course} is full.`;
		await this.#store.add(course, name);
		return `${name}, you have a place in ${course}.`;
	}
}
