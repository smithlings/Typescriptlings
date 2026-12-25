// I AM NOT DONE

// A campsite in Italy sends its bookings to a travel portal. PORTAL.md says what the
// portal wants to read. In the program a booking looks different, and so it should.
//
// `JSON.stringify(booking)` compiled at once. The portal answered 400, and later,
// when the names were right, it showed a family for the day before they came.
//
// A `Date` is a moment, and the day depends on where you look at a clock. This is a
// moment on a clock in Tokyo:
//
//	date.toTemporalInstant().toZonedDateTimeISO("Asia/Tokyo") // has .hour, .toPlainDate(), ...
//
// Done when: `toRequestBody` returns the text of the request, as PORTAL.md describes it:
//  - with these fields and no others, also when `Booking` gets a new field next year.
//  - for any booking that the type allows, on a computer in any time zone.
//  - nothing else changes: not the booking, not the time zone of the program. `Booking` stays
//    as it is.
export interface Booking {
	id: string;
	guestName: string;
	/** The moment at which the guests want to arrive. */
	arrival: Date;
	nights: number;
	/** Whole cents, never below 0. */
	priceCents: number;
	/** How many of each extra, by its code. */
	extras: Map<string, number>;
	/** Undefined if the guest said nothing about it, null if the guest took the note back. */
	note: string | null | undefined;
	/** For the people at the gate. Guests must never read it. */
	staffRemark: string;
}

export function toRequestBody(booking: Booking): string {
	return JSON.stringify(booking);
}
