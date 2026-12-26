// Wrong: gives all bookings of a member, whatever the day
// Caught by: a member has at most two bookings on one day
import type { Booking, Store } from "./store.ts";

/** Keeps the bookings in an array. */
class FakeStore implements Store {
	readonly #bookings: Booking[] = [];

	onCourt(court: number, day: string): Booking[] {
		return this.#bookings.filter((b) => b.court === court && b.day === day);
	}

	ofMember(member: string): Booking[] {
		return this.#bookings.filter((b) => b.member === member);
	}

	add(booking: Booking): void {
		this.#bookings.push(booking);
	}
}

export const testStore = (): Store => new FakeStore();
