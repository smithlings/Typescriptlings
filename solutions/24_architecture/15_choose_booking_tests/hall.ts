// A tennis hall rents its courts by the hour, from 8 to 22. The rules are in this file, and
// everything they need to know about earlier bookings comes from a `Store`.
import type { Booking, Store } from "./store.ts";

export type Answer = "booked" | "closed" | "too long" | "too many" | "taken";

export function book(store: Store, booking: Booking): Answer {
	const { court, day, from, to, member } = booking;
	if (from < 8 || to > 22) return "closed";
	if (to - from > 2) return "too long";
	if (store.ofMember(member, day).length >= 2) return "too many";
	if (store.onCourt(court, day).some((other) => other.from < to && from < other.to)) return "taken";
	store.add(booking);
	return "booked";
}
