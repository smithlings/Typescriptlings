// Wrong: gives the bookings of the whole hall for one court
// Caught by: two bookings on one court never overlap
import type { Booking, Store } from "./store.ts";

/** Keeps the bookings in an array. */
class FakeStore implements Store {
	readonly #bookings: Booking[] = [];

	onCourt(_court: number, day: string): Booking[] {
		return this.#bookings.filter((b) => b.day === day);
	}

	ofMember(member: string, day: string): Booking[] {
		return this.#bookings.filter((b) => b.member === member && b.day === day);
	}

	add(booking: Booking): void {
		this.#bookings.push(booking);
	}
}

export const testStore = (): Store => new FakeStore();
