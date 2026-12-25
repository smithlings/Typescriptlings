import type { Booking, Store } from "./store.ts";

/** Keeps the bookings in an array. */
export function testStore(): Store {
	const bookings: Booking[] = [];
	const onCourt = (court: number, day: string) => bookings.filter((b) => b.court === court && b.day === day);
	const ofMember = (member: string, day: string) => bookings.filter((b) => b.member === member && b.day === day);
	const add = (booking: Booking) => void bookings.push(booking);
	return { onCourt, ofMember, add };
}
