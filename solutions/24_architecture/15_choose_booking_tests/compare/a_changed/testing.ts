import type { Booking, Store } from "./store.ts";

/** Keeps the bookings in an array. */
export function testStore(): Store {
	const bookings: Booking[] = [];
	const onCourt = (court: number, day: string) => bookings.filter((b) => b.court === court && b.day === day);
	const ofMember = (member: string, day: string) => bookings.filter((b) => b.member === member && b.day === day);
	const add = (booking: Booking) => {
		const { court, day, from, to, member } = booking;
		if (ofMember(member, day).length >= 2) return "too many";
		if (onCourt(court, day).some((other) => other.from < to && from < other.to)) return "taken";
		bookings.push(booking);
		return "booked";
	};
	return { onCourt, ofMember, add };
}
