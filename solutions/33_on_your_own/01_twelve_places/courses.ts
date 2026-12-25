// An evening school takes the bookings for its courses with this code. It works.
// The names are kept in a store on another computer, so every call to it takes a
// moment, a short one or a long one, and ends at some time. Only this code writes to
// the store, and names are only ever added.
// Now the school writes:
//
//	A course now has at most twelve places. Please tell people when it is full.
//
// Answer the question in PREDICT.md, and then make the change.
//
// Done when: `Courses` keeps these promises:
//  - A course never has more than twelve names on its list. Names that were in the
//    store before count as well.
//  - Whoever gets a place reads the same text as today. When all twelve are taken,
//    `book` returns "Sorry, Pottery is full." with the name of the course.
//  - A booking which fails gives its place back: `book` rejects with the same error
//    object as the store, and later bookings go on as if nobody had made this one.
//  - `Store` stays as it is, and so does the way in which `Courses` is used.

export interface Store {
	/** The names on the list of a course, which is empty for a new course. */
	names(course: string): Promise<string[]>;
	/** Puts a name on the list. Rejects if the name could not be saved. */
	add(course: string, name: string): Promise<void>;
}

const PLACES = 12;

export class Courses {
	readonly #store: Store;
	/** The end of the last booking of each course. It never rejects. */
	readonly #last = new Map<string, Promise<unknown>>();

	constructor(store: Store) {
		this.#store = store;
	}

	/** Returns the text that the visitor reads. Bookings for one course go one after the other. */
	book(course: string, name: string): Promise<string> {
		const before = this.#last.get(course) ?? Promise.resolve();
		const mine = before.then(() => this.#take(course, name));
		// Only the caller hears about a failure. The next booking starts all the same.
		this.#last.set(
			course,
			mine.catch(() => {}),
		);
		return mine;
	}

	async #take(course: string, name: string): Promise<string> {
		const names = await this.#store.names(course);
		if (names.length >= PLACES) return `Sorry, ${course} is full.`;
		await this.#store.add(course, name);
		return `${name}, you have a place in ${course}.`;
	}
}
