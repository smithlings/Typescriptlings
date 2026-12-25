// Wrong: after a failure it sets the number from before, and forgets who came in between
// Caught by: a booking that ends while another one is being saved gives no place away
export interface Store {
	/** The names on the list of a course, which is empty for a new course. */
	names(course: string): Promise<string[]>;
	/** Puts a name on the list. Rejects if the name could not be saved. */
	add(course: string, name: string): Promise<void>;
}

const PLACES = 12;

export class Courses {
	readonly #store: Store;
	/** The places that are taken or promised, for each course that somebody asked for. */
	readonly #counts = new Map<string, Promise<{ taken: number }>>();

	constructor(store: Store) {
		this.#store = store;
	}

	async book(course: string, name: string): Promise<string> {
		const count = await this.#count(course);
		if (count.taken >= PLACES) return `Sorry, ${course} is full.`;
		const before = count.taken;
		count.taken++; // before the next await, so nobody else gets this place
		try {
			await this.#store.add(course, name);
		} catch (err) {
			count.taken = before;
			throw err;
		}
		return `${name}, you have a place in ${course}.`;
	}

	#count(course: string): Promise<{ taken: number }> {
		const known = this.#counts.get(course);
		if (known !== undefined) return known;
		const count = this.#store.names(course).then((names) => ({ taken: names.length }));
		this.#counts.set(course, count);
		count.catch(() => this.#counts.delete(course));
		return count;
	}
}
