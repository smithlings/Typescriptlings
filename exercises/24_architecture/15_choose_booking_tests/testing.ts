// I AM NOT DONE

// The rules of the hall are in hall.ts, and nobody has tested them yet. Each test
// needs a store that begins without bookings. On the website that is `SqliteStore`,
// with a database file. The tests in hall.test.ts ask this file for theirs.
//
// Done when: every call of `testStore` gives a new, empty `Store`, and the tests of the
// rules in `book` pass with it. It gives back each `Booking` as it was stored. How it
// keeps them is up to you. hall.ts and store.ts, with its `SqliteStore`, are in order.
import type { Store } from "./store.ts";

export function testStore(): Store {
	throw new Error("there is no store for the tests yet");
}
