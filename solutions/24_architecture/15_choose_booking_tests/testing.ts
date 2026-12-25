// The rules of the hall are in hall.ts, and nobody has tested them yet. Each test
// needs a store that begins without bookings. On the website that is `SqliteStore`,
// with a database file. The tests in hall.test.ts ask this file for theirs.
//
// Done when: every call of `testStore` gives a new, empty `Store`, and the tests of the
// rules in `book` pass with it. It gives back each `Booking` as it was stored. How it
// keeps them is up to you. hall.ts and store.ts, with its `SqliteStore`, are in order.
import type { Booking, Store } from "./store.ts";

/** Keeps the bookings in an array. */
export function testStore(): Store {
	const bookings: Booking[] = [];
	const onCourt = (court: number, day: string) => bookings.filter((b) => b.court === court && b.day === day);
	const ofMember = (member: string, day: string) => bookings.filter((b) => b.member === member && b.day === day);
	const add = (booking: Booking) => void bookings.push(booking);
	return { onCourt, ofMember, add };
}
